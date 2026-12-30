import type { Request, Response } from "express";
import * as residentService from "../services/resident.service.js";
import type { SuccessResponse } from "../types/api.types.js";
import type { ResidentList, ResidentResponse } from "../types/resident.types.js";
import { validate } from "../utils/validate.js";
import {
  idParamSchema,
  residentBodySchema,
  residentQuerySchema,
} from "../validators/resident.validator.js";

// Express 5 sends errors from async functions to the error handler automatically

export async function getResidents(
  req: Request,
  res: Response<SuccessResponse<ResidentList>>
): Promise<void> {
  const query = validate(residentQuerySchema, req.query);
  const data = await residentService.listResidents(query);
  res.status(200).json({ success: true, message: "Residents retrieved", data });
}

export async function getResidentById(
  req: Request,
  res: Response<SuccessResponse<ResidentResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const data = await residentService.getResident(id);
  res.status(200).json({ success: true, message: "Resident retrieved", data });
}

export async function createResident(
  req: Request,
  res: Response<SuccessResponse<ResidentResponse>>
): Promise<void> {
  const input = validate(residentBodySchema, req.body);
  const data = await residentService.createResident(input);
  res.status(201).json({ success: true, message: "Resident registered", data });
}

export async function updateResident(
  req: Request,
  res: Response<SuccessResponse<ResidentResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const input = validate(residentBodySchema, req.body);
  const data = await residentService.updateResident(id, input);
  res.status(200).json({ success: true, message: "Resident updated", data });
}

export async function deleteResident(req: Request, res: Response): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  await residentService.deleteResident(id);
  res.status(204).send();
}