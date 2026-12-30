import type { SuccessResponse } from "../types/api";
import type { DashboardData } from "../types/request";
import { api } from "./api";

export async function fetchDashboard(): Promise<DashboardData> {
  const response = await api.get<SuccessResponse<DashboardData>>("/reports/dashboard");
  return response.data.data;
}