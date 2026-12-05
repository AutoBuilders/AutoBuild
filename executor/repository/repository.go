package repository

import (
	"log"

	"github.com/AutoBuilders/AutoBuild/executor/entity"
	"github.com/google/uuid"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

// PipelineBuildRepository provides persistence operations for PipelineBuild and StageBuild entities.
type PipelineBuildRepository struct {
	db *gorm.DB
}

// NewPipelineBuildRepository initialises a new PipelineBuildRepository backed by a SQLite database at the given DSN.
func NewPipelineBuildRepository(dsn string) *PipelineBuildRepository {
	db := initDB(dsn)
	return &PipelineBuildRepository{db: db}
}

func initDB(dsn string) *gorm.DB {
	// TODO: make db generic. It should be able to take any db and it's corresponding dsn.
	db, err := gorm.Open(sqlite.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}

	if err := db.AutoMigrate(&entity.StageBuild{}, &entity.PipelineBuild{}, &entity.PipelineStageBuild{}); err != nil {
		log.Fatalf("failed to auto-migrate: %v", err)
	}

	return db
}

// Save upserts a PipelineBuild and its associated StageBuilds in a single transaction.
func (r *PipelineBuildRepository) Save(pb entity.PipelineBuild) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Session(&gorm.Session{FullSaveAssociations: true}).Save(&pb).Error; err != nil {
			return err
		}
		return tx.Model(&pb).Association("StageBuilds").Replace(pb.StageBuilds)
	})
}

// FindByID retrieves a PipelineBuild by its ID, preloading its StageBuilds.
func (r *PipelineBuildRepository) FindByID(id uuid.UUID) (entity.PipelineBuild, error) {
	var pb entity.PipelineBuild
	err := r.db.Preload("StageBuilds").First(&pb, "id = ?", id).Error
	return pb, err
}

// FindAll retrieves all PipelineBuilds, preloading their StageBuilds.
func (r *PipelineBuildRepository) FindAll() ([]entity.PipelineBuild, error) {
	var pbs []entity.PipelineBuild
	err := r.db.Preload("StageBuilds").Find(&pbs).Error
	return pbs, err
}

// Delete removes a PipelineBuild by its ID.
func (r *PipelineBuildRepository) Delete(id uuid.UUID) error {
	return r.db.Delete(&entity.PipelineBuild{}, "id = ?", id).Error
}

// FindStageBuildByID retrieves a StageBuild by its ID.
func (r *PipelineBuildRepository) FindStageBuildByID(id uuid.UUID) (entity.StageBuild, error) {
	var sb entity.StageBuild
	err := r.db.First(&sb, "id = ?", id).Error
	return sb, err
}
