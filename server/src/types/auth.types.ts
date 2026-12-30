import type { Role } from "@prisma/client";

// The logged-in user. The password hash is never included.
export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  role: Role;
}

export interface LoginResult {
  token: string;
  user: AuthUser;
}