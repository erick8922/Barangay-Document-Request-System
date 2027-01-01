import type { Pagination } from "./resident";

export interface DocumentType {
  id: number;
  name: string;
  description: string | null;
  fee: number;
  isActive: boolean;
}

export interface DocumentTypeList {
  items: DocumentType[];
  pagination: Pagination;
}

export interface DocumentTypeBody {
  name: string;
  description: string;
  fee: number;
  isActive: boolean;
}