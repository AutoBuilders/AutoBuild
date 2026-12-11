package runner

import (
	"context"
	"os"

	"dagger.io/dagger"
)

// SetupDaggerClient initialises a Dagger client and returns a DaggerRunner backed by it.
// Panics if the Dagger engine cannot be reached.
func SetupDaggerClient() *DaggerRunner {
	ctx := context.Background()
	// 1. Initialize the Dagger client
	client, err := dagger.Connect(ctx, dagger.WithLogOutput(os.Stdout))
	if err != nil {
		panic(err)
	}
	// return ctx, client

	return NewDaggerRunner(client)
}
