package handler

import (
	"errors"
	"net/http"

	customerror "github.com/AutoBuilders/AutoBuild/executor/error"
	"github.com/AutoBuilders/AutoBuild/executor/dto"
	"github.com/google/uuid"
)

// PipelineBuildService is the interface the build handler uses to query and delete pipeline builds.
type PipelineBuildService interface {
	GetPipelineBuild(id uuid.UUID) (*dto.PipelineBuildDTO, error)
	GetAllPipelineBuilds() (*[]dto.PipelineBuildDTO, error)
	DeletePipelineBuild(id uuid.UUID) error
}

// PipelineBuildHandler handles HTTP requests for retrieving and deleting pipeline builds.
type PipelineBuildHandler struct {
	srv PipelineBuildService
}

// NewPipelineBuildHandler creates a PipelineBuildHandler wired to the given service.
func NewPipelineBuildHandler(srv PipelineBuildService) *PipelineBuildHandler {
	pipelineBuildHandler := &PipelineBuildHandler{
		srv: srv,
	}

	return pipelineBuildHandler
}

// HandleGetPipelineBuild retrieves a single PipelineBuild by ID from the path parameter.
func (pbh *PipelineBuildHandler) HandleGetPipelineBuild(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(r.PathValue("pipelineBuildId"))
	if err != nil {
		writeJSONError(w, "invalid pipeline build id", http.StatusBadRequest)
		return
	}

	pb, err := pbh.srv.GetPipelineBuild(id)
	if err != nil {
		var nfe *customerror.NotFoundError
		if errors.As(err, &nfe) {
			writeJSONError(w, nfe.Message, http.StatusNotFound)
		} else {
			writeJSONError(w, "internal server error", http.StatusInternalServerError)
		}
		return
	}

	writeJSON(w, pb)
}

// HandleGetAllPipelineBuilds retrieves all PipelineBuilds.
func (pbh *PipelineBuildHandler) HandleGetAllPipelineBuilds(w http.ResponseWriter, r *http.Request) {
	pbs, err := pbh.srv.GetAllPipelineBuilds()
	if err != nil {
		writeJSONError(w, "internal server error", http.StatusInternalServerError)
		return
	}

	writeJSON(w, pbs)
}

// HandleDeletePipelineBuild deletes a PipelineBuild by ID.
// Returns 404 if not found, 422 if the build is currently in progress.
func (pbh *PipelineBuildHandler) HandleDeletePipelineBuild(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(r.PathValue("pipelineBuildId"))
	if err != nil {
		writeJSONError(w, "invalid pipeline build id", http.StatusBadRequest)
		return
	}

	if err := pbh.srv.DeletePipelineBuild(id); err != nil {
		var nfe *customerror.NotFoundError
		var ioe *customerror.InvalidOperationError
		if errors.As(err, &nfe) {
			writeJSONError(w, nfe.Message, http.StatusNotFound)
		} else if errors.As(err, &ioe) {
			writeJSONError(w, ioe.Message, http.StatusUnprocessableEntity)
		} else {
			writeJSONError(w, "internal server error", http.StatusInternalServerError)
		}
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
