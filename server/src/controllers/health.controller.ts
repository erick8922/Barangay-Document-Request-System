import { Request, Response } from "express";
import { isDatabaseConnected } from "../services/health.service.js";
import { ErrorResponse, HealthData, SuccessResponse } from "../types/api.types.js";

export async function getHealth(
  _req: Request,
  res: Response<SuccessResponse<HealthData> | ErrorResponse>
): Promise<void> {
  const connected = await isDatabaseConnected();

  if (!connected) {
    res.status(503).json({ success: false, message: "Database is not connected" });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Barangay Document Request System API is running",
    data: {
      status: "ok",
      database: "connected",
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
}