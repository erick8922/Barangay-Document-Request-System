import type { DocumentType, Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type {
  DocumentTypeList,
  DocumentTypeResponse,
} from "../types/documentType.types.js";
import { AppError } from "../utils/AppError.js";
import type {
  DocumentTypeInput,
  DocumentTypeQuery,
} from "../validators/documentType.validator.js";

function toResponse(documentType: DocumentType): DocumentTypeResponse {
  return {
    ...documentType,
    fee: Number(documentType.fee),
    createdAt: documentType.createdAt.toISOString(),
    updatedAt: documentType.updatedAt.toISOString(),
  };
}

export async function listDocumentTypes(
  query: DocumentTypeQuery
): Promise<DocumentTypeList> {
  const { page, limit, search, isActive } = query;

  const where: Prisma.DocumentTypeWhereInput = {
    isActive,
    name: search ? { contains: search } : undefined,
  };

  const [documentTypes, total] = await prisma.$transaction([
    prisma.documentType.findMany({
      where,
      orderBy: { name: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.documentType.count({ where }),
  ]);

  return {
    items: documentTypes.map(toResponse),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getDocumentType(id: number): Promise<DocumentTypeResponse> {
  const documentType = await prisma.documentType.findUnique({ where: { id } });

  if (!documentType) {
    throw new AppError(404, "Document type not found");
  }

  return toResponse(documentType);
}

export async function createDocumentType(
  input: DocumentTypeInput
): Promise<DocumentTypeResponse> {
  return toResponse(await prisma.documentType.create({ data: input }));
}

export async function updateDocumentType(
  id: number,
  input: DocumentTypeInput
): Promise<DocumentTypeResponse> {
  return toResponse(await prisma.documentType.update({ where: { id }, data: input }));
}

export async function deleteDocumentType(id: number): Promise<void> {
  await prisma.documentType.delete({ where: { id } });
}