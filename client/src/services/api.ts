import axios from "axios";
import type { ErrorResponse, FieldError } from "../types/api";

const TOKEN_KEY = "bdrs_token";

export const SESSION_EXPIRED_EVENT = "bdrs:session-expired";

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
};

// Every request to the backend goes through this one instance
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
  timeout: 10000,
});

// Attach the token to each request
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A 401 (except on the login form) means the session has ended
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.url !== "/auth/login"
    ) {
      tokenStorage.clear();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

// Turns any error into a message the user can understand
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ErrorResponse>(error)) {
    if (!error.response) {
      return "Cannot reach the server. Please check that the backend is running.";
    }
    return error.response.data?.message ?? "Something went wrong.";
  }
  return "Something went wrong.";
}

// Validation errors sent by the server, used to mark form fields
export function getFieldErrors(error: unknown): FieldError[] {
  if (axios.isAxiosError<ErrorResponse>(error)) {
    return error.response?.data?.errors ?? [];
  }
  return [];
}