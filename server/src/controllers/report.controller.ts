import type { Request, Response } from "express";
import * as reportService from "../services/report.service.js";
import type { SuccessResponse } from "../types/api.types.js";
import type { DashboardData, ReportSummary } from "../types/report.types.js";
import { validate } from "../utils/validate.js";
import { reportQuerySchema } from "../validators/report.validator.js";

export async function getSummary(
  req: Request,
  res: Response<SuccessResponse<ReportSummary>>
): Promise<void> {
  const query = validate(reportQuerySchema, req.query);
  const data = await reportService.getSummary(query);
  res.status(200).json({ success: true, message: "Report generated", data });
}

export async function getDashboard(
  _req: Request,
  res: Response<SuccessResponse<DashboardData>>
): Promise<void> {
  const data = await reportService.getDashboard();
  res.status(200).json({ success: true, message: "Dashboard data retrieved", data });
}