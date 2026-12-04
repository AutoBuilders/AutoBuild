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

type PipelineBuildExecutorService interface {
	StartBuild(buildCtx context.Context, pipelineDTO dto.PipelineDTO) (dto.PipelineBuildDTO, bool)
}

type PipelineBuildExecuteHandler struct {
	srv PipelineBuildExecutorService
}

func NewPipelineExecuteHandler(pipelineBuildExecutorService *service.PipelineBuildExecutorService) *PipelineBuildExecuteHandler {
	return &PipelineBuildExecuteHandler{
		srv: pipelineBuildExecutorService,
	}
}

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
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(pipelineBuildDTO)
	}
}

func parsePayload(r *http.Request, w http.ResponseWriter) (dto.PipelineDTO, bool) {
	var pipelineDTO dto.PipelineDTO

	err := json.NewDecoder(r.Body).Decode(&pipelineDTO)
	if err != nil {
		writeJSONError(w, "invalid JSON payload: "+err.Error(), http.StatusBadRequest)
		return dto.PipelineDTO{}, true
	}

	return pipelineDTO, false
}
