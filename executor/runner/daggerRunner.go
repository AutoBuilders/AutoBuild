package runner

import (
	"context"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sort"

	"dagger.io/dagger"

	"github.com/AutoBuilders/AutoBuild/executor/dto"
	"github.com/AutoBuilders/AutoBuild/executor/mapper"
	"github.com/google/uuid"
)

// DaggerRunner executes pipeline builds inside Dagger containers.
type DaggerRunner struct {
	client *dagger.Client
}

// NewDaggerRunner creates a DaggerRunner using the provided Dagger client.
func NewDaggerRunner(client *dagger.Client) *DaggerRunner {
	return &DaggerRunner{
		client: client,
	}
}

// StartBuild executes the pipeline stages in order inside a Dagger container.
// Stages are sorted by StageOrder before execution. If a stage fails, all subsequent stages
// are marked STOPPED. The notify callback is called on every state transition.
// Returns the final PipelineBuildDTO and true if any stage failed.
func (dr *DaggerRunner) StartBuild(buildCtx context.Context, pipelineDTO dto.PipelineDTO, notify func(dto.PipelineBuildDTO)) (dto.PipelineBuildDTO, bool) {
	container, pipelineBuildDTO, anyStageBuildFailed, err := dr.initBuild(dr.client, pipelineDTO, notify)
	if err != nil {
		pipelineBuildDTO.CurrentState = dto.PipelineFailed
		notify(pipelineBuildDTO)
		return pipelineBuildDTO, true
	}

	// execute per stage in the container
	for i, stage := range pipelineDTO.Stages {
		stageBuild := &pipelineBuildDTO.StageBuilds[i]

		if anyStageBuildFailed {
			stageBuild.CurrentState = dto.StageStopped
			notify(pipelineBuildDTO)
			continue
		}

		stageBuild.CurrentState = dto.StageRunning
		notify(pipelineBuildDTO)

		scriptPath := fmt.Sprintf("/tmp/script_%s.sh", stage.Name)
		stageContainer := container.WithNewFile(scriptPath, stage.Command, dagger.ContainerWithNewFileOpts{
			Permissions: 0755,
		}).WithExec([]string{"sh", "-e", scriptPath}, dagger.ContainerWithExecOpts{
			Expect: dagger.ReturnTypeAny,
		})

		stdout, _ := stageContainer.Stdout(buildCtx)
		stderr, _ := stageContainer.Stderr(buildCtx)
		exitCode, exitErr := stageContainer.ExitCode(buildCtx)

		// TODO: abstract it behind a log store which for local will be simply file
		logPath := mapper.StageBuildLogPath(pipelineBuildDTO.Id, stageBuild.Id)
		logFile, fileErr := os.Create(logPath)
		if fileErr != nil {
			log.Printf("failed to create log file for stage %s at %s: %v", stageBuild.Id, logPath, fileErr)
		} else {
			if stdout != "" {
				if _, writeErr := fmt.Fprint(logFile, stdout); writeErr != nil {
					log.Printf("failed to write stdout for stage %s at %s: %v", stageBuild.Id, logPath, writeErr)
				}
			}
			if stderr != "" {
				if _, writeErr := fmt.Fprint(logFile, stderr); writeErr != nil {
					log.Printf("failed to write stderr for stage %s at %s: %v", stageBuild.Id, logPath, writeErr)
				}
			}
			if closeErr := logFile.Close(); closeErr != nil {
				log.Printf("failed to close log file for stage %s at %s: %v", stageBuild.Id, logPath, closeErr)
			}
		}

		stageFailed := exitErr != nil || exitCode != 0
		if stageFailed {
			anyStageBuildFailed = true
			stageBuild.CurrentState = dto.StageFailed
			notify(pipelineBuildDTO)
			continue
		}

		stageBuild.CurrentState = dto.StageSuccess
		notify(pipelineBuildDTO)
	}

	if !anyStageBuildFailed {
		pipelineBuildDTO.CurrentState = dto.PipelineSuccess
	} else {
		pipelineBuildDTO.CurrentState = dto.PipelineFailed
	}

	notify(pipelineBuildDTO)

	return pipelineBuildDTO, anyStageBuildFailed
}

func (dr *DaggerRunner) initBuild(client *dagger.Client, pipelineDTO dto.PipelineDTO, notify func(dto.PipelineBuildDTO)) (*dagger.Container, dto.PipelineBuildDTO, bool, error) {
	container := client.Container().From("alpine").WithWorkdir("/src")

	sort.Slice(pipelineDTO.Stages, func(i, j int) bool {
		return pipelineDTO.Stages[i].StageOrder < pipelineDTO.Stages[j].StageOrder
	})
	pipelineBuildDTO := initializePipelineBuild(pipelineDTO)
	notify(pipelineBuildDTO)

	logDir := filepath.Join("..", "pipeline_build_logs", pipelineBuildDTO.Id.String())
	if err := os.MkdirAll(logDir, 0755); err != nil {
		return nil, pipelineBuildDTO, false, fmt.Errorf("failed to create log directory: %w", err)
	}

	pipelineBuildDTO.CurrentState = dto.PipelineRunning
	notify(pipelineBuildDTO)

	return container, pipelineBuildDTO, false, nil
}

func initializePipelineBuild(pipelineDTO dto.PipelineDTO) dto.PipelineBuildDTO {
	pipelineBuildId, _ := uuid.NewV7()
	pipelineBuildDTO := dto.PipelineBuildDTO{
		Id:           pipelineBuildId,
		PipelineId:   pipelineDTO.Id,
		PipelineName: pipelineDTO.Name,
		CurrentState: dto.PipelineWaiting,
		StageBuilds:  []dto.StageBuildDTO{},
	}

	for _, stageDTO := range pipelineDTO.Stages {
		stageBuildId, _ := uuid.NewV7()
		stageBuildDTO := dto.StageBuildDTO{
			Id:           stageBuildId,
			StageId:      stageDTO.Id,
			StageName:    stageDTO.Name,
			StageOrder:   stageDTO.StageOrder,
			CurrentState: dto.StageWaiting,
		}

		pipelineBuildDTO.StageBuilds = append(pipelineBuildDTO.StageBuilds, stageBuildDTO)
	}

	return pipelineBuildDTO
}
