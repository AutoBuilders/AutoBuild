package service

import (
	"context"

	"github.com/AutoBuilders/AutoBuild/executor/dto"
)

// Runner is the interface the executor service uses to run a pipeline build.
type Runner interface {
	StartBuild(buildCtx context.Context, pipelineDTO dto.PipelineDTO, notify func(dto.PipelineBuildDTO)) (dto.PipelineBuildDTO, bool)
}

// PipelineBuildExecutorService orchestrates pipeline builds by delegating to a Runner and notifying on state changes.
type PipelineBuildExecutorService struct {
	notify func(dto.PipelineBuildDTO) // TODO: have an error returned in case of failures
	runner Runner
}

// NewPipelineBuildExecutorService creates a PipelineBuildExecutorService with the given notify callback and runner.
// The notify callback is invoked on every state transition during a build.
func NewPipelineBuildExecutorService(notify func(dto.PipelineBuildDTO), runnerClient Runner) *PipelineBuildExecutorService {
	return &PipelineBuildExecutorService{
		notify:       notify,
		runner: runnerClient,
	}
}

// StartBuild delegates execution to the underlying Runner and returns the final build state and whether any stage failed.
func (es *PipelineBuildExecutorService) StartBuild(buildCtx context.Context, pipelineDTO dto.PipelineDTO) (dto.PipelineBuildDTO, bool) {
	// TODO: error handling
	// TODO: Instead of returning boolean try throwing error and handling it which will make it explicit
	return es.runner.StartBuild(buildCtx, pipelineDTO, es.notify)
}
