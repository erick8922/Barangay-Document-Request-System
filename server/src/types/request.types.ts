import type { RequestStatus } from "@prisma/client";
import type { PaginationMeta } from "./resident.types.js";

export interface RequestResponse {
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

export interface RequestList {
  items: RequestResponse[];
  pagination: PaginationMeta;
}