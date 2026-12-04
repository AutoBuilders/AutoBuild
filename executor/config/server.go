package config

import (
	"net/http"
	"os"
	"time"
)

func InitServer(mux *http.ServeMux) (string, *http.Server) {

	// Configure server settings explicitly
	serverAddr := "127.0.0.1:" + os.Getenv("EXECUTOR_PORT")
	server := &http.Server{
		Addr:           serverAddr,
		Handler:        mux,
		ReadTimeout:    10 * time.Second, // Max duration reading the entire request
		WriteTimeout:   10 * time.Second, // Max duration writing the response
		MaxHeaderBytes: 1 << 20,          // 1 MB max header size
	}
	return serverAddr, server
}

