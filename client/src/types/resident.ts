export type Sex = "MALE" | "FEMALE";
export type CivilStatus = "SINGLE" | "MARRIED" | "WIDOWED" | "SEPARATED";

export interface Resident {
  id: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
  suffix: string | null;
  birthDate: string;
  sex: Sex;
  civilStatus: CivilStatus;
  purok: string;
  contactNumber: string | null;
  createdAt: string;
  updatedAt: string;
}

// What the form holds: every field is text while the user is typing
export interface ResidentFormValues {
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  birthDate: string;
  sex: Sex | "";
  civilStatus: CivilStatus | "";
  purok: string;
  contactNumber: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ResidentList {
  items: Resident[];
  pagination: Pagination;
}