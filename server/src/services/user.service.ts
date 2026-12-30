import type { Prisma, User } from "@prisma/client";
import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import type { UserList, UserResponse } from "../types/user.types.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateUserInput,
  UpdateUserInput,
  UserQuery,
} from "../validators/user.validator.js";

const SALT_ROUNDS = 10;

// Picks the safe fields only, so passwordHash is never sent
function toResponse(user: User): UserResponse {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function listUsers({ page, limit, search }: UserQuery): Promise<UserList> {
  const where: Prisma.UserWhereInput = search
    ? { OR: [{ username: { contains: search } }, { fullName: { contains: search } }] }
    : {};

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      orderBy: { fullName: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: users.map(toResponse),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getUser(id: number): Promise<UserResponse> {
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return toResponse(user);
}

export async function createUser(input: CreateUserInput): Promise<UserResponse> {
  const { password, ...data } = input;
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  return toResponse(await prisma.user.create({ data: { ...data, passwordHash } }));
}

export async function updateUser(
  id: number,
  input: UpdateUserInput,
  currentUserId: number
): Promise<UserResponse> {
  // Prevents an admin from locking themselves out
  if (id === currentUserId && (input.role !== "ADMIN" || !input.isActive)) {
    throw new AppError(400, "You cannot remove your own admin access");
  }

  const { password, ...data } = input;
  const passwordHash = password ? await bcrypt.hash(password, SALT_ROUNDS) : undefined;

  return toResponse(
    await prisma.user.update({ where: { id }, data: { ...data, passwordHash } })
  );
}

export async function deleteUser(id: number, currentUserId: number): Promise<void> {
  if (id === currentUserId) {
    throw new AppError(400, "You cannot delete your own account");
  }

  await prisma.user.delete({ where: { id } });
}