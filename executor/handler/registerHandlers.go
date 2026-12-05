package handler

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"

	"github.com/AutoBuilders/AutoBuild/executor/dto"
	"github.com/AutoBuilders/AutoBuild/executor/mapper"
	"github.com/AutoBuilders/AutoBuild/executor/repository"
	"github.com/AutoBuilders/AutoBuild/executor/runner"
	"github.com/AutoBuilders/AutoBuild/executor/service"
)

func writeJSON(w http.ResponseWriter, body any) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(body)
}

func writeJSONError(w http.ResponseWriter, msg string, status int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]string{"error": msg})
}

// RegisterHandlers wires all HTTP routes to their handlers on the given mux.
func RegisterHandlers(mux *http.ServeMux, repo *repository.PipelineBuildRepository) {
	//TODO: Block it behind local profile.. it should be only activated for local profile
	// mux.HandleFunc(executePipelineHttpMethod+" "+executePipelineUrl, handleExecutePipeline(repo))
	runner := runner.SetupDaggerClient() // TODO: inject it from outside
	pipelineBuildExecutorService := service.NewPipelineBuildExecutorService(func(pbd dto.PipelineBuildDTO) {

		pb := mapper.PipelineBuildFromDTO(pbd)

		if err := repo.Save(pb); err != nil {
			log.Printf("failed to persist pipeline build: %v", err)
		}

		fmt.Println("-------------------------------")
		b, _ := json.MarshalIndent(pbd, "", "  ")
		fmt.Println("Build snapshot:", string(b))
		fmt.Println("-------------------------------")
	}, runner)

	pipelineBuildExecuteHandler := NewPipelineExecuteHandler(pipelineBuildExecutorService)
	mux.HandleFunc("POST /api/v1/execute/pipeline", pipelineBuildExecuteHandler.HandleExecutePipeline)

	pipelineService := service.NewPipelineBuildService(repo)
	pipelineBuildHandler := NewPipelineBuildHandler(pipelineService)

	mux.HandleFunc("GET /api/v1/pipeline/build/{pipelineBuildId}", pipelineBuildHandler.HandleGetPipelineBuild)
	mux.HandleFunc("GET /api/v1/pipeline/build/{$}", pipelineBuildHandler.HandleGetAllPipelineBuilds)
	mux.HandleFunc("DELETE /api/v1/pipeline/build/{pipelineBuildId}", pipelineBuildHandler.HandleDeletePipelineBuild)

	stageBuildLogsService := service.NewStageBuildLogsService(repo)
	stageBuildLogsHandler := NewStageBuildLogsHandler(stageBuildLogsService)
	mux.HandleFunc("GET /api/v1/stage/build/logs/{stageBuildId}", stageBuildLogsHandler.HandleGetStageBuildLogs)
}
