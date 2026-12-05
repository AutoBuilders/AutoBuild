package dto

import "github.com/google/uuid"

// StageBuildDTO represents the execution state of a single stage within a pipeline build.
type StageBuildDTO struct {
	Id uuid.UUID `json:"id"`

	StageId uuid.UUID `json:"stageId"`

	StageName string `json:"stageName"`

	StageOrder int `json:"stageOrder"`

	CurrentState StageExecutionState `json:"stageExecutionState"`
}

// PipelineBuildDTO represents the execution state of a full pipeline run, including all its stage builds.
type PipelineBuildDTO struct {
	Id uuid.UUID `json:"id"`

	PipelineId uuid.UUID `json:"pipelineId"`

	PipelineName string `json:"pipelineName"`

	CurrentState PipelineExecutionState `json:"currentState"`

	StageBuilds []StageBuildDTO `json:"stageBuilds"`
}

// StageDTO carries the definition of a single pipeline stage as received from the caller.
type StageDTO struct {
	Id uuid.UUID `json:"id"`

	Name string `json:"name"`

	ScriptType string `json:"scriptType"`

	Command string `json:"command"`

	StageOrder int `json:"stageOrder"`
}

// PipelineDTO carries the definition of a pipeline and its ordered stages as received from the caller.
type PipelineDTO struct {
	Id uuid.UUID `json:"id"`

	Name string `json:"name"`

	Stages []StageDTO `json:"stages"`
}
