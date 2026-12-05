package handler

import (
	"errors"
	"net/http"

	customerror "github.com/AutoBuilders/AutoBuild/executor/error"
	"github.com/google/uuid"
)

// StageBuildLogsService is the interface the logs handler uses to retrieve stage build logs.
type StageBuildLogsService interface {
	GetStageBuildLogs(id uuid.UUID) (map[string]string, error)
}

// StageBuildLogsHandler handles HTTP requests for retrieving stage build log output.
type StageBuildLogsHandler struct {
	srv StageBuildLogsService
}

// NewStageBuildLogsHandler creates a StageBuildLogsHandler wired to the given service.
func NewStageBuildLogsHandler(srv StageBuildLogsService) *StageBuildLogsHandler {
	return &StageBuildLogsHandler{srv: srv}
}

// HandleGetStageBuildLogs retrieves the log output for a stage build by ID from the path parameter.
// Returns 404 if the stage build does not exist.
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

	writeJSON(w, logs)
}
