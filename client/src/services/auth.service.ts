import type { AuthUser, LoginResult, SuccessResponse } from "../types/api";
import { api } from "./api";

export async function loginRequest(
  username: string,
  password: string
): Promise<LoginResult> {
  const response = await api.post<SuccessResponse<LoginResult>>("/auth/login", {
    username,
    password,
  });
  return response.data.data;
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const response = await api.get<SuccessResponse<AuthUser>>("/auth/me");
  return response.data.data;
}