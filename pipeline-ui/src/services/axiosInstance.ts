import axios from "axios";
import { idp } from "../config/authConfig";
import { useErrorStore } from "../store/errorStore";
import { getError } from "../lib/error";

const axiosInstance = axios.create();

axiosInstance.interceptors.request.use((config) => {
  const token = idp.getToken();

  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

const STATUS_ERROR_KEY: Record<number, string> = {
  401: "UNAUTHORIZED",
  408: "REQUEST_TIMEOUT",
  440: "SESSION_EXPIRED",
  503: "NETWORK_ERROR",
};

/**
 * Axios response interceptor to handle errors globally.
 * Will set the error state in the error store based on the response status code or network error.
 * If the error is not recognized, it will default to "UNKNOWN_ERROR".
 * The error store will contain the title, message, and code for the error.
 * The error message from the server will be used if available; otherwise, a default message will be used.
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {

    // Currently the backend doesn't provide message keys for errors, so we will use the message from the backend if available.
    const status: number | undefined = error.response?.status;
    const serverMessage: string | undefined = error.response?.data?.detail;

    const errorKey = !error.response ? "NETWORK_ERROR" : (status ? STATUS_ERROR_KEY[status] ?? "UNKNOWN_ERROR" : "UNKNOWN_ERROR");
    const base = getError(errorKey);

    // for now since we don't have a proper message key, we'll default to this message for client side erros with the respective message
    if (status === 400) {
      base.title = "Error while processing request";
    }

    // This is duplicated for now to have the error message from the backend.
    console.error("[ERROR]: axios interceptor:", serverMessage ?? error.message);

    useErrorStore.getState().setError({
      title: base.title,
      message: serverMessage ?? base.message,
      code: status ?? base.code,
    });

    // Reject the promise to allow further error handling if needed
    return Promise.reject(error);
  }
);

export default axiosInstance;
