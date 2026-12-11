package customerror

// InvalidOperationError is returned when an operation is not permitted given the current state of a resource.
type InvalidOperationError struct {
	Message string
}

func (e *InvalidOperationError) Error() string {
	return e.Message
}

// NewInvalidOperationError creates an InvalidOperationError with the given message.
func NewInvalidOperationError(msg string) *InvalidOperationError {
	return &InvalidOperationError{Message: msg}
}

func (e *InvalidOperationError) Is(target error) bool {
	_, ok := target.(*InvalidOperationError)
	return ok
}
