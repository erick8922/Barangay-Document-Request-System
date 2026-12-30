import type { Resident } from "@prisma/client";

// What the API sends back: dates become text
export interface ResidentResponse
  extends Omit<Resident, "birthDate" | "createdAt" | "updatedAt"> {
  birthDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ResidentList {
  items: ResidentResponse[];
  pagination: PaginationMeta;
}