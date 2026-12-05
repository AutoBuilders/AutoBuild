package mapper

import (
	"path/filepath"

	"github.com/AutoBuilders/AutoBuild/executor/dto"
	"github.com/AutoBuilders/AutoBuild/executor/entity"
	"github.com/google/uuid"
)

// logDir is relative to the executor binary location, matching the convention in daggerRunner.go.
const logDir = "../pipeline_build_logs"

// StageBuildLogPath returns the conventional log file path for a stage build.
func StageBuildLogPath(pipelineBuildID, stageBuildID uuid.UUID) string {
	return filepath.Join(logDir, pipelineBuildID.String(), stageBuildID.String()+".log")
}

func StageBuildToDTO(sb entity.StageBuild, stageName string) dto.StageBuildDTO {
	return dto.StageBuildDTO{
		Id:           sb.ID,
		StageId:      sb.StageID,
		StageName:    sb.StageName,
		StageOrder:   sb.StageOrder,
		CurrentState: dto.StageExecutionState(sb.CurrentState),
	}
}

func StageBuildFromDTO(d dto.StageBuildDTO, pipelineBuildID uuid.UUID) entity.StageBuild {
	return entity.StageBuild{
		ID:           d.Id,
		StageID:      d.StageId,
		StageName:    d.StageName,
		StageOrder:   d.StageOrder,
		CurrentState: entity.StageExecutionState(d.CurrentState),
		LogPath:      StageBuildLogPath(pipelineBuildID, d.Id),
	}
}

func PipelineBuildToDTO(pb entity.PipelineBuild) dto.PipelineBuildDTO {
	stageBuilds := make([]dto.StageBuildDTO, len(pb.StageBuilds))
	for i, sb := range pb.StageBuilds {
		stageBuilds[i] = StageBuildToDTO(sb, "")
	}
	return dto.PipelineBuildDTO{
		Id:           pb.ID,
		PipelineId:   pb.PipelineID,
		PipelineName: pb.PipelineName,
		CurrentState: dto.PipelineExecutionState(pb.CurrentState),
		StageBuilds:  stageBuilds,
	}
}

func PipelineBuildFromDTO(d dto.PipelineBuildDTO) entity.PipelineBuild {
	stageBuilds := make([]entity.StageBuild, len(d.StageBuilds))
	for i, sb := range d.StageBuilds {
		stageBuilds[i] = StageBuildFromDTO(sb, d.Id)
	}
	return entity.PipelineBuild{
		ID:           d.Id,
		PipelineID:   d.PipelineId,
		PipelineName: d.PipelineName,
		CurrentState: entity.PipelineExecutionState(d.CurrentState),
		StageBuilds:  stageBuilds,
	}
}
