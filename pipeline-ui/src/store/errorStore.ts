import type { ErrorType } from "../types/errorType";
import { create } from "zustand";

interface ErrorStore {
    error: ErrorType | null;
    setError: (error: ErrorType) => void;
    clearError: () => void;
}

export const useErrorStore = create<ErrorStore>((set) => ({
    error: null,
    setError: (error) => set({ error }),
    clearError: () => set({ error: null }),
}));