package handler

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/AutoBuilders/AutoBuild/executor/dto"
	"github.com/AutoBuilders/AutoBuild/executor/service"
)

// TODO: It should be only available for local profiles as this payload should be read from message queue

// PipelineBuildExecutorService is the interface the execute handler uses to start a pipeline build.
type PipelineBuildExecutorService interface {
	StartBuild(buildCtx context.Context, pipelineDTO dto.PipelineDTO) (dto.PipelineBuildDTO, bool)
}

// PipelineBuildExecuteHandler handles HTTP requests that trigger a pipeline build execution.
type PipelineBuildExecuteHandler struct {
	srv PipelineBuildExecutorService
}

// NewPipelineExecuteHandler creates a PipelineBuildExecuteHandler wired to the given executor service.
func NewPipelineExecuteHandler(pipelineBuildExecutorService *service.PipelineBuildExecutorService) *PipelineBuildExecuteHandler {
	return &PipelineBuildExecuteHandler{
		srv: pipelineBuildExecutorService,
	}
}

// HandleExecutePipeline accepts a PipelineDTO, validates it, runs the build synchronously,
// and returns the final PipelineBuildDTO or an error response.
func (h *PipelineBuildExecuteHandler) HandleExecutePipeline(w http.ResponseWriter, r *http.Request) {
	pipelineDTO, shouldReturn := parsePayload(r, w)
	if shouldReturn {
		return
	}

	fmt.Println("Executing Pipeline ", pipelineDTO.Name)

	pipelineBuildDTO, anyStageBuildFailed := h.srv.StartBuild(context.Background(), pipelineDTO)

	if anyStageBuildFailed {
		pipelineBuildDTO.CurrentState = dto.PipelineFailed
		writeJSONError(w, "pipeline failed", http.StatusInternalServerError)
	} else {
		pipelineBuildDTO.CurrentState = dto.PipelineSuccess
		writeJSON(w, pipelineBuildDTO)
	}
}

func parsePayload(r *http.Request, w http.ResponseWriter) (dto.PipelineDTO, bool) {
	var pipelineDTO dto.PipelineDTO

	err := json.NewDecoder(r.Body).Decode(&pipelineDTO)
	if err != nil {
		writeJSONError(w, "invalid JSON payload: "+err.Error(), http.StatusBadRequest)
		return dto.PipelineDTO{}, true
	}

	if validationErr := validatePipelineDTO(pipelineDTO); validationErr != "" {
		writeJSONError(w, validationErr, http.StatusBadRequest)
		return dto.PipelineDTO{}, true
	}

	return pipelineDTO, false
}

func validatePipelineDTO(p dto.PipelineDTO) string {
	seen := make(map[int]bool, len(p.Stages))
	for _, stage := range p.Stages {
		if stage.StageOrder < 0 {
			return fmt.Sprintf("stage %q has invalid stageOrder %d", stage.Name, stage.StageOrder)
		}
		if seen[stage.StageOrder] {
			return fmt.Sprintf("duplicate stageOrder %d", stage.StageOrder)
		}
		seen[stage.StageOrder] = true
	}
	return ""
}
