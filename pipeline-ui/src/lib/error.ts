import type { ErrorType } from "../types/errorType";

export const ERROR_MAP: Record<string, ErrorType> = {

    ERROR_FETCH_PIPELINES: {
        title: "Error fetching pipelines",
        message: "There was an error while fetching the pipelines. Please try again later.",
        code: 500,
    },
    ERROR_FETCHING_PIPELINE: {
        title: "Error fetching pipeline",
        message: "There was an error while fetching the pipeline. Please try again later.",
        code: 500,
    },
    PIPELINE_NOT_FOUND: {
        title: "Pipeline not found",
        message: "The requested pipeline could not be found. Please check the pipeline ID and try again.",
        code: 404,
    },
    ERROR_CREATING_PIPELINE: {
        title: "Error creating pipeline",
        message: "There was an error while creating the pipeline. Please try again later.",
        code: 500,
    },
    ERROR_DELETING_PIPELINE: {
        title: "Error deleting pipeline",
        message: "There was an error while deleting the pipeline. Please try again later.",
        code: 500,
    },
    ERROR_RUNNING_PIPELINE: {
        title: "Error running pipeline",
        message: "There was an error while running the pipeline. Please try again later.",
        code: 500,
    },
    ERROR_FETCHING_BUILDS: {
        title: "Error fetching builds",
        message: "There was an error while fetching the builds. Please try again later.",
        code: 500,
    },
    ERROR_FETCHING_BUILD: {
        title: "Error fetching build",
        message: "There was an error while fetching the build. Please try again later.",
        code: 500,
    },
    BUILD_NOT_FOUND: {
        title: "Build not found",
        message: "The requested build could not be found. Please check the build ID and try again.",
        code: 404,
    },
    ERROR_FETCHING_LOGS: {
        title: "Error fetching logs",
        message: "There was an error while fetching the logs. Please try again later.",
        code: 500,
    },
    ERROR_DELETING_BUILD: {
        title: "Error deleting build",
        message: "There was an error while deleting the build. Please try again later.",
        code: 500,
    },
    REQUEST_TIMEOUT: {
        title: "Request timeout",
        message: "The request took too long to complete. Please try again later.",
        code: 408,
    },
    UNAUTHORIZED: {
        title: "Unauthorized",
        message: "You are not authorized to perform this action. Please check your credentials and try again.",
        code: 401,
    },
    SESSION_EXPIRED: {
        title: "Session expired",
        message: "Your session has expired. Please log in again to continue.",
        code: 440,
    },
    NETWORK_ERROR: {
        title: "Network error",
        message: "There was a network error. Please check your internet connection and try again.",
        code: 503,
    },
    UNKNOWN_ERROR: {
        title: "Unknown error",
        message: "An unknown error occurred. Please try again later.",
        code: 520,
    }
};


export function getError(key: string): ErrorType {
    return ERROR_MAP[key] ?? {
        title: "Something went wrong",
        message: "An unexpected error occurred. Please try again.",
    };
}  