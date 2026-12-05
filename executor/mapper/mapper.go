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

// StageBuildToDTO converts a StageBuild entity to a StageBuildDTO.
func StageBuildToDTO(sb entity.StageBuild, stageName string) dto.StageBuildDTO {
	return dto.StageBuildDTO{
		Id:           sb.ID,
		StageId:      sb.StageID,
		StageName:    sb.StageName,
		StageOrder:   sb.StageOrder,
		CurrentState: dto.StageExecutionState(sb.CurrentState),
	}
}

// StageBuildFromDTO converts a StageBuildDTO to a StageBuild entity.
// The log file path is derived from the pipeline build ID and stage build ID.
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

// PipelineBuildToDTO converts a PipelineBuild entity to a PipelineBuildDTO.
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

// PipelineBuildFromDTO converts a PipelineBuildDTO to a PipelineBuild entity.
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
