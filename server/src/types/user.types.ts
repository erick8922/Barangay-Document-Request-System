import type { AuthUser } from "./auth.types.js";
import type { PaginationMeta } from "./resident.types.js";

export interface UserResponse extends AuthUser {
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserList {
  items: UserResponse[];
  pagination: PaginationMeta;
}