import type { Prisma, Resident } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type { ResidentList, ResidentResponse } from "../types/resident.types.js";
import { AppError } from "../utils/AppError.js";
import type { ResidentInput, ResidentQuery } from "../validators/resident.validator.js";

function toResponse(resident: Resident): ResidentResponse {
  return {
    ...resident,
    birthDate: resident.birthDate.toISOString().slice(0, 10),
    createdAt: resident.createdAt.toISOString(),
    updatedAt: resident.updatedAt.toISOString(),
  };
}

export async function listResidents(query: ResidentQuery): Promise<ResidentList> {
  const { page, limit, search, sex, civilStatus, purok } = query;

  // Every word typed must match the first, middle or last name
  const words = search ? search.split(/\s+/).filter(Boolean) : [];

  const where: Prisma.ResidentWhereInput = {
    sex,
    civilStatus,
    purok: purok || undefined,
    AND: words.map((word) => ({
      OR: [
        { firstName: { contains: word } },
        { middleName: { contains: word } },
        { lastName: { contains: word } },
      ],
    })),
  };

  const [residents, total] = await prisma.$transaction([
    prisma.resident.findMany({
      where,
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }, { id: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.resident.count({ where }),
  ]);

  return {
    items: residents.map(toResponse),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getResident(id: number): Promise<ResidentResponse> {
  const resident = await prisma.resident.findUnique({ where: { id } });

  if (!resident) {
    throw new AppError(404, "Resident not found");
  }

  return toResponse(resident);
}

export async function createResident(input: ResidentInput): Promise<ResidentResponse> {
  return toResponse(await prisma.resident.create({ data: input }));
}

export async function updateResident(
  id: number,
  input: ResidentInput
): Promise<ResidentResponse> {
  return toResponse(await prisma.resident.update({ where: { id }, data: input }));
}

export async function deleteResident(id: number): Promise<void> {
  await prisma.resident.delete({ where: { id } });
}