import type { SuccessResponse } from "../types/api";
import type {
  DocumentRequest,
  DocumentTypeOption,
  RequestFormValues,
  RequestList,
  StatusChange,
} from "../types/request";
import { api } from "./api";

// Tells the notification bell to count the pending requests again
export const REQUESTS_CHANGED_EVENT = "bdrs:requests-changed";

function notifyChange(): void {
  window.dispatchEvent(new Event(REQUESTS_CHANGED_EVENT));
}

export interface RequestQuery {
  page: number;
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

function toBody(values: RequestFormValues) {
  return {
    residentId: Number(values.residentId),
    documentTypeId: Number(values.documentTypeId),
    purpose: values.purpose,
  };
}

export async function fetchRequests(query: RequestQuery): Promise<RequestList> {
  const response = await api.get<SuccessResponse<RequestList>>("/requests", {
    params: { ...query, limit: 10 },
  });
  return response.data.data;
}

export async function fetchRequest(id: string): Promise<DocumentRequest> {
  const response = await api.get<SuccessResponse<DocumentRequest>>(`/requests/${id}`);
  return response.data.data;
}

export async function fetchActiveDocumentTypes(): Promise<DocumentTypeOption[]> {
  const response = await api.get<SuccessResponse<{ items: DocumentTypeOption[] }>>(
    "/document-types",
    { params: { isActive: true, limit: 100 } }
  );
  return response.data.data.items;
}

export async function createRequest(values: RequestFormValues): Promise<DocumentRequest> {
  const response = await api.post<SuccessResponse<DocumentRequest>>(
    "/requests",
    toBody(values)
  );
  notifyChange();
  return response.data.data;
}

export async function updateRequest(
  id: string,
  values: RequestFormValues
): Promise<DocumentRequest> {
  const response = await api.put<SuccessResponse<DocumentRequest>>(
    `/requests/${id}`,
    toBody(values)
  );
  notifyChange();
  return response.data.data;
}

export async function changeRequestStatus(
  id: number,
  change: StatusChange
): Promise<DocumentRequest> {
  const response = await api.patch<SuccessResponse<DocumentRequest>>(
    `/requests/${id}/status`,
    change
  );
  notifyChange();
  return response.data.data;
}

export async function deleteRequest(id: number): Promise<void> {
  await api.delete(`/requests/${id}`);
  notifyChange();
}