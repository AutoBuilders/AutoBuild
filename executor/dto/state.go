package dto

// StageExecutionState represents the lifecycle state of an individual stage build.
type StageExecutionState string

const (
    StageWaiting StageExecutionState = "WAITING"
    StageRunning StageExecutionState = "RUNNING"
    StageSuccess StageExecutionState = "SUCCESS"
    StageFailed StageExecutionState = "FAILED"
    StageStopped StageExecutionState = "STOPPED"
)


// PipelineExecutionState represents the lifecycle state of a pipeline build.
 type PipelineExecutionState string

 const (
     PipelineWaiting PipelineExecutionState = "WAITING"
     PipelineRunning PipelineExecutionState = "RUNNING"
     PipelineSuccess PipelineExecutionState = "SUCCESS"
     PipelineFailed PipelineExecutionState = "FAILED"
 )

