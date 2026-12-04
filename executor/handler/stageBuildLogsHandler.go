package handler

import (
	"encoding/json"
	"errors"
	"net/http"

	customerror "github.com/AutoBuilders/AutoBuild/executor/error"
	"github.com/google/uuid"
)

type StageBuildLogsService interface {
	GetStageBuildLogs(id uuid.UUID) (map[string]string, error)
}

type StageBuildLogsHandler struct {
	srv StageBuildLogsService
}

func NewStageBuildLogsHandler(srv StageBuildLogsService) *StageBuildLogsHandler {
	return &StageBuildLogsHandler{srv: srv}
}

func (h *StageBuildLogsHandler) HandleGetStageBuildLogs(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(r.PathValue("stageBuildId"))
	if err != nil {
		writeJSONError(w, "invalid stage build id", http.StatusBadRequest)
		return
	}

	logs, err := h.srv.GetStageBuildLogs(id)
	if err != nil {
		var nfe *customerror.NotFoundError
		if errors.As(err, &nfe) {
			writeJSONError(w, nfe.Message, http.StatusNotFound)
		} else {
			writeJSONError(w, "internal server error", http.StatusInternalServerError)
		}
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(logs)
}
