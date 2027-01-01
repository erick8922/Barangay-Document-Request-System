import type { SuccessResponse } from "../types/api";
import type { ReportSummary } from "../types/report";
import { api } from "./api";

export async function fetchReport(
  dateFrom: string,
  dateTo: string
): Promise<ReportSummary> {
  const response = await api.get<SuccessResponse<ReportSummary>>("/reports/summary", {
    params: { dateFrom: dateFrom || undefined, dateTo: dateTo || undefined },
  });
  return response.data.data;
}