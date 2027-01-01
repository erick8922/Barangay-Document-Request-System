import type { SuccessResponse } from "../types/api";
import type { Resident, ResidentFormValues, ResidentList } from "../types/resident";
import { api } from "./api";

export interface ResidentQuery {
  page: number;
  search?: string;
  sex?: string;
}

export async function fetchResidents(query: ResidentQuery): Promise<ResidentList> {
  const response = await api.get<SuccessResponse<ResidentList>>("/residents", {
    params: { ...query, limit: 10 },
  });
  return response.data.data;
}

export async function fetchResident(id: string): Promise<Resident> {
  const response = await api.get<SuccessResponse<Resident>>(`/residents/${id}`);
  return response.data.data;
}

export async function createResident(values: ResidentFormValues): Promise<Resident> {
  const response = await api.post<SuccessResponse<Resident>>("/residents", values);
  return response.data.data;
}

export async function updateResident(
  id: string,
  values: ResidentFormValues
): Promise<Resident> {
  const response = await api.put<SuccessResponse<Resident>>(`/residents/${id}`, values);
  return response.data.data;
}

export async function deleteResident(id: number): Promise<void> {
  await api.delete(`/residents/${id}`);
}