import type { SuccessResponse } from "../types/api";
import type { DocumentTypeBody, DocumentTypeList } from "../types/documentType";
import { api } from "./api";

export async function fetchDocumentTypes(
  page: number,
  search: string
): Promise<DocumentTypeList> {
  const response = await api.get<SuccessResponse<DocumentTypeList>>("/document-types", {
    params: { page, limit: 10, search: search || undefined },
  });
  return response.data.data;
}

export async function createDocumentType(body: DocumentTypeBody): Promise<void> {
  await api.post("/document-types", body);
}

export async function updateDocumentType(
  id: number,
  body: DocumentTypeBody
): Promise<void> {
  await api.put(`/document-types/${id}`, body);
}

export async function deleteDocumentType(id: number): Promise<void> {
  await api.delete(`/document-types/${id}`);
}