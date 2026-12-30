import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type { DashboardData, ReportSummary, StatusCounts } from "../types/report.types.js";
import type { ReportQuery } from "../validators/report.validator.js";
import { listRequests } from "./request.service.js";

async function countByStatus(
  where: Prisma.DocumentRequestWhereInput
): Promise<StatusCounts> {
  // The database counts the rows of each status
  const groups = await prisma.documentRequest.groupBy({
    by: ["status"],
    where,
    _count: { _all: true },
  });

  const counts: StatusCounts = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    released: 0,
  };

  const keys = {
    PENDING: "pending",
    APPROVED: "approved",
    REJECTED: "rejected",
    RELEASED: "released",
  } as const;

  for (const group of groups) {
    counts[keys[group.status]] = group._count._all;
    counts.total += group._count._all;
  }

  return counts;
}

export async function getSummary({ dateFrom, dateTo }: ReportQuery): Promise<ReportSummary> {
  // Filters by date requested, using whole days in Philippine time
  const where: Prisma.DocumentRequestWhereInput = {
    requestedAt: {
      gte: dateFrom ? new Date(`${dateFrom}T00:00:00.000+08:00`) : undefined,
      lte: dateTo ? new Date(`${dateTo}T23:59:59.999+08:00`) : undefined,
    },
  };

  const [counts, typeGroups, documentTypes] = await Promise.all([
    countByStatus(where),
    prisma.documentRequest.groupBy({
      by: ["documentTypeId"],
      where,
      _count: { _all: true },
    }),
    prisma.documentType.findMany({ orderBy: { name: "asc" } }),
  ]);

  // Every document type is listed, including those with zero requests
  const byDocumentType = documentTypes.map((type) => ({
    documentTypeId: type.id,
    name: type.name,
    total: typeGroups.find((group) => group.documentTypeId === type.id)?._count._all ?? 0,
  }));

  return {
    dateFrom: dateFrom ?? null,
    dateTo: dateTo ?? null,
    counts,
    byDocumentType,
  };
}

export async function getDashboard(): Promise<DashboardData> {
  const [totalResidents, counts, recent] = await Promise.all([
    prisma.resident.count(),
    countByStatus({}),
    listRequests({ page: 1, limit: 5 }),
  ]);

  return { totalResidents, counts, recentRequests: recent.items };
}