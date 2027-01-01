import type { Pagination } from "./resident";

export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "RELEASED";

export interface DocumentRequest {
  id: number;
  requestNo: string;
  purpose: string;
  status: RequestStatus;
  rejectionReason: string | null;
  requestedAt: string;
  approvedAt: string | null;
  releasedAt: string | null;
  resident: { id: number; fullName: string };
  documentType: { id: number; name: string; fee: number };
}

export interface DashboardData {
  totalResidents: number;
  counts: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    released: number;
  };
  recentRequests: DocumentRequest[];
}

export interface DocumentTypeOption {
  id: number;
  name: string;
  fee: number;
}

export interface RequestFormValues {
  residentId: string;
  documentTypeId: string;
  purpose: string;
}

export interface RequestList {
  items: DocumentRequest[];
  pagination: Pagination;
}

export type StatusChange =
  | { status: "APPROVED" }
  | { status: "RELEASED" }
  | { status: "REJECTED"; rejectionReason: string };