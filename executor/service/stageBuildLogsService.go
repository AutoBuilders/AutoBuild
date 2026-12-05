package service

import (
	"errors"
	"fmt"
	"os"

	"github.com/AutoBuilders/AutoBuild/executor/entity"
	customerror "github.com/AutoBuilders/AutoBuild/executor/error"
	"github.com/AutoBuilders/AutoBuild/executor/repository"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// StageBuildLogsService retrieves log output for stage builds.
type StageBuildLogsService struct {
	db *repository.PipelineBuildRepository
}

// NewStageBuildLogsService creates a StageBuildLogsService backed by the given repository.
func NewStageBuildLogsService(db *repository.PipelineBuildRepository) *StageBuildLogsService {
	return &StageBuildLogsService{db: db}
}

// GetStageBuildLogs returns the log output for a stage build.
// Returns an empty log for STOPPED stages. Returns NotFoundError if the stage build does not exist.
func (s *StageBuildLogsService) GetStageBuildLogs(id uuid.UUID) (map[string]string, error) {
	sb, err := s.db.FindStageBuildByID(id)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, customerror.NewNotFoundError("StageBuild with id " + id.String() + " not found")
		}
		return nil, errors.New("unexpected error finding StageBuild with id " + id.String())
	}

	if sb.CurrentState == entity.StageStopped {
		return map[string]string{"log": ""}, nil
	}

	logs, err := readLogFile(sb)
	if err != nil {
		return nil, err
	}

	return map[string]string{"log": logs}, nil
}

func readLogFile(sb entity.StageBuild) (string, error) {
	if sb.LogPath == "" {
		return "", errors.New("no log path set for StageBuild " + sb.ID.String())
	}

	data, err := os.ReadFile(sb.LogPath)
	if err != nil {
		return "", fmt.Errorf("failed to read log file for StageBuild %s: %w", sb.ID.String(), err)
	}

	return string(data), nil
}
