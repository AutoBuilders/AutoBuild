package customerror

type InvalidOperationError struct {
	Message string
}

func (e *InvalidOperationError) Error() string {
	return e.Message
}

func NewInvalidOperationError(msg string) *InvalidOperationError {
	return &InvalidOperationError{Message: msg}
}

func (e *InvalidOperationError) Is(target error) bool {
	_, ok := target.(*InvalidOperationError)
	return ok
}
