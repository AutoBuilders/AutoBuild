
// ErrorType represents the structure of an error object that can be used throughout the application to standardize error handling and display.
export type ErrorType = {
    title: string;
    message: string;
    code?: number;
}

/*
 * ErrorAction represents an optional action that can be associated with an error, allowing users to take corrective measures or retry operations.
 * To use: call the setError function and provide a callback function as a parameter to the action property.
 * For eg: useErrorStore.getState().setError(
 *   getError("ERROR_FETCH_PIPELINES"),
 *   { label: "Retry", onAction: () => console.log("[RETRY] Retrying fetchData...") }
 * );
 */
export type ErrorAction = {
    label: string;
    onAction: () => void;
}