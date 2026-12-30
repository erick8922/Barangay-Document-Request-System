import type { RequestResponse } from "./request.types.js";

export interface StatusCounts {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  released: number;
}

export interface ReportSummary {
  dateFrom: string | null;
  dateTo: string | null;
  counts: StatusCounts;
  byDocumentType: { documentTypeId: number; name: string; total: number }[];
}

export interface DashboardData {
  totalResidents: number;
  counts: StatusCounts;
  recentRequests: RequestResponse[];
}