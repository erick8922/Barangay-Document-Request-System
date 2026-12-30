import type { Prisma, RequestStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type { RequestList, RequestResponse } from "../types/request.types.js";
import { AppError } from "../utils/AppError.js";
import type {
  RequestInput,
  RequestQuery,
  StatusInput,
} from "../validators/request.validator.js";

// Also load the related resident and document type
const include = {
  resident: true,
  documentType: true,
} satisfies Prisma.DocumentRequestInclude;

type RequestWithRelations = Prisma.DocumentRequestGetPayload<{ include: typeof include }>;

// Which status a request must have before it can move to the new status
const requiredStatus: Record<StatusInput["status"], RequestStatus> = {
  APPROVED: "PENDING",
  REJECTED: "PENDING",
  RELEASED: "APPROVED",
};

function toResponse(request: RequestWithRelations): RequestResponse {
  const { resident, documentType } = request;

  // Year in Philippine time (UTC+8)
  const year = new Date(request.requestedAt.getTime() + 8 * 60 * 60 * 1000).getUTCFullYear();

  return {
    id: request.id,
    requestNo: `DR-${year}-${String(request.id).padStart(4, "0")}`,
    purpose: request.purpose,
    status: request.status,
    rejectionReason: request.rejectionReason,
    requestedAt: request.requestedAt.toISOString(),
    approvedAt: request.approvedAt?.toISOString() ?? null,
    releasedAt: request.releasedAt?.toISOString() ?? null,
    resident: {
      id: resident.id,
      fullName: [resident.firstName, resident.middleName, resident.lastName, resident.suffix]
        .filter(Boolean)
        .join(" "),
    },
    documentType: {
      id: documentType.id,
      name: documentType.name,
      fee: Number(documentType.fee),
    },
  };
}

// The resident must exist and the document type must exist and be active
async function checkReferences(input: RequestInput): Promise<void> {
  const resident = await prisma.resident.findUnique({ where: { id: input.residentId } });

  if (!resident) {
    throw new AppError(400, "Validation failed", [
      { field: "residentId", message: "Resident does not exist" },
    ]);
  }

  const documentType = await prisma.documentType.findUnique({
    where: { id: input.documentTypeId },
  });

  if (!documentType || !documentType.isActive) {
    throw new AppError(400, "Validation failed", [
      { field: "documentTypeId", message: "Document type does not exist or is inactive" },
    ]);
  }
}

export async function listRequests(query: RequestQuery): Promise<RequestList> {
  const { page, limit, search, status, residentId, documentTypeId, dateFrom, dateTo } = query;
  const words = search ? search.split(/\s+/).filter(Boolean) : [];

  const where: Prisma.DocumentRequestWhereInput = {
    status,
    residentId,
    documentTypeId,
    // The dates are whole days in Philippine time
    requestedAt: {
      gte: dateFrom ? new Date(`${dateFrom}T00:00:00.000+08:00`) : undefined,
      lte: dateTo ? new Date(`${dateTo}T23:59:59.999+08:00`) : undefined,
    },
    AND: words.map((word) => ({
      resident: {
        OR: [
          { firstName: { contains: word } },
          { middleName: { contains: word } },
          { lastName: { contains: word } },
        ],
      },
    })),
  };

  const [requests, total] = await prisma.$transaction([
    prisma.documentRequest.findMany({
      where,
      include,
      orderBy: [{ requestedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.documentRequest.count({ where }),
  ]);

  return {
    items: requests.map(toResponse),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getRequest(id: number): Promise<RequestResponse> {
  const request = await prisma.documentRequest.findUnique({ where: { id }, include });

  if (!request) {
    throw new AppError(404, "Document request not found");
  }

  return toResponse(request);
}

export async function createRequest(input: RequestInput): Promise<RequestResponse> {
  await checkReferences(input);
  return toResponse(await prisma.documentRequest.create({ data: input, include }));
}

export async function updateRequest(
  id: number,
  input: RequestInput
): Promise<RequestResponse> {
  await getRequest(id); // 404 if it does not exist
  await checkReferences(input);

  // The status is part of the condition, so a processed request is never changed
  const { count } = await prisma.documentRequest.updateMany({
    where: { id, status: "PENDING" },
    data: input,
  });

  if (count === 0) {
    throw new AppError(400, "Only pending requests can be edited");
  }

  return getRequest(id);
}

export async function changeStatus(
  id: number,
  input: StatusInput
): Promise<RequestResponse> {
  const current = await getRequest(id);
  const now = new Date();

  const { count } = await prisma.documentRequest.updateMany({
    where: { id, status: requiredStatus[input.status] },
    data: {
      status: input.status,
      approvedAt: input.status === "APPROVED" ? now : undefined,
      releasedAt: input.status === "RELEASED" ? now : undefined,
      rejectionReason: input.status === "REJECTED" ? input.rejectionReason : undefined,
    },
  });

  if (count === 0) {
    throw new AppError(
      400,
      `Cannot change status from ${current.status} to ${input.status}`
    );
  }

  return getRequest(id);
}

export async function deleteRequest(id: number): Promise<void> {
  await getRequest(id);

  const { count } = await prisma.documentRequest.deleteMany({
    where: { id, status: "PENDING" },
  });

  if (count === 0) {
    throw new AppError(400, "Only pending requests can be deleted");
  }
}