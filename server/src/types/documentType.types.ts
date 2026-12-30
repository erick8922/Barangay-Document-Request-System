import type { DocumentType } from "@prisma/client";
import type { PaginationMeta } from "./resident.types.js";

// Prisma returns fee as a Decimal and dates as Date; the API sends number and text
export interface DocumentTypeResponse
  extends Omit<DocumentType, "fee" | "createdAt" | "updatedAt"> {
  fee: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentTypeList {
  items: DocumentTypeResponse[];
  pagination: PaginationMeta;
}