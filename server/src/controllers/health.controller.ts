import { Request, Response } from "express";
import { HealthData, SuccessResponse } from "../types/api.types.js";

export function getHealth(
  _req: Request,
  res: Response<SuccessResponse<HealthData>>
): void {
  res.status(200).json({
    success: true,
    message: "Barangay Document Request System API is running",
    data: {
      status: "ok",
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
}