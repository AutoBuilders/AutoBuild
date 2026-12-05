package entity

import (
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// PipelineExecutionState represents the lifecycle state of a pipeline build record.
type PipelineExecutionState string

const (
	PipelineWaiting PipelineExecutionState = "WAITING"
	PipelineRunning PipelineExecutionState = "RUNNING"
	PipelineSuccess PipelineExecutionState = "SUCCESS"
	PipelineFailed  PipelineExecutionState = "FAILED"
)

// StageExecutionState represents the lifecycle state of an individual stage build record.
type StageExecutionState string

const (
	StageWaiting StageExecutionState = "WAITING"
	StageRunning StageExecutionState = "RUNNING"
	StageSuccess StageExecutionState = "SUCCESS"
	StageFailed  StageExecutionState = "FAILED"
	StageStopped StageExecutionState = "STOPPED"
)

// StageBuild is the GORM entity that persists the execution record of a single pipeline stage.
type StageBuild struct {
	ID           uuid.UUID           `gorm:"type:uuid;primaryKey"`
	StageID      uuid.UUID           `gorm:"type:uuid;not null;column:stage_id"`
	StageName    string              `gorm:"type:varchar(255);not null;column:stage_name"`
	CurrentState StageExecutionState `gorm:"type:varchar(20);not null;column:stage_build_current_state;default:WAITING"`
	StageOrder   int                 `gorm:"not null;column:stage_order"`
	LogPath      string              `gorm:"not null;column:log_path"`
}

func (s *StageBuild) BeforeCreate(tx *gorm.DB) error {
	if s.ID == uuid.Nil {
		s.ID = uuid.New()
	}
	if s.CurrentState == "" {
		s.CurrentState = StageWaiting
	}
	return nil
}

// PipelineStageBuild is the join-table entity that links a PipelineBuild to its StageBuild records.
type PipelineStageBuild struct {
	PipelineBuildID uuid.UUID `gorm:"type:uuid;primaryKey;column:pipeline_build_id;constraint:OnDelete:CASCADE;"`
	StageBuildID    uuid.UUID `gorm:"type:uuid;primaryKey;column:stage_build_id;constraint:OnDelete:CASCADE;"`
}

// PipelineBuild is the GORM entity that persists the execution record of a full pipeline run.
type PipelineBuild struct {
	ID           uuid.UUID              `gorm:"type:uuid;primaryKey"`
	PipelineID   uuid.UUID              `gorm:"type:uuid;not null;column:pipeline_id"`
	PipelineName string                 `gorm:"type:varchar(255);not null;column:pipeline_name"`
	StageBuilds  []StageBuild           `gorm:"many2many:pipeline_stage_builds;joinForeignKey:PipelineBuildID;joinReferences:StageBuildID"`
	CurrentState PipelineExecutionState `gorm:"type:varchar(20);not null;column:pipeline_build_current_state;default:WAITING"`
}

func (p *PipelineBuild) BeforeCreate(tx *gorm.DB) error {
	if p.ID == uuid.Nil {
		p.ID = uuid.New()
	}
	if p.CurrentState == "" {
		p.CurrentState = PipelineWaiting
	}
	return nil
}
