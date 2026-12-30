// These match the responses of the backend
export interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: FieldError[];
}

export type Role = "ADMIN" | "STAFF";

export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  role: Role;
}

export interface LoginResult {
  token: string;
  user: AuthUser;
}