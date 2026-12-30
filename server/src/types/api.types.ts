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

export interface HealthData {
  status: "ok";
  database: "connected";
  uptimeSeconds: number;
  timestamp: string;
}