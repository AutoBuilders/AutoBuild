package config

import (
	"net/http"
	"os"
	"time"
)

// InitServer creates and returns an HTTP server bound to localhost on the port
// specified by the EXECUTOR_PORT environment variable.
func InitServer(mux *http.ServeMux) (string, *http.Server) {
	// Configure server settings explicitly
	serverAddr := "127.0.0.1:" + os.Getenv("EXECUTOR_PORT")
	// 10s: GitHub webhook spec requires a 2XX response within 10s or the delivery is marked failed
	const maxOpsTime = 10 * time.Second

	server := &http.Server{
		Addr:           serverAddr,
		Handler:        mux,
		ReadTimeout:    maxOpsTime,
		WriteTimeout:   maxOpsTime,
		MaxHeaderBytes: 1 << 20, // 1 MB: matches Go's http.DefaultMaxHeaderBytes
	}
	return serverAddr, server
}
