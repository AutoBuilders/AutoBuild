import type { ErrorType, ErrorAction } from "../types/errorType";
import { create } from "zustand";

// Definition of the ErrorStore interface
/**
 * ErrorStore is a Zustand store that manages the global error state of the application.
 * It holds the current error and an optional action that can be taken in response to the error.
 * The store provides methods to set and clear errors, allowing components to react to errors consistently.
 */
interface ErrorStore {
    error: ErrorType | null;
    action: ErrorAction | null;
    setError: (error: ErrorType, action?: ErrorAction) => void;
    clearError: () => void;
}

export const useErrorStore = create<ErrorStore>((set) => ({
    error: null,
    action: null,
    setError: (error, action) => set({ error, action: action ?? null }),
    clearError: () => set({ error: null, action: null }),
}));