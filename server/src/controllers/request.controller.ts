import type { Request, Response } from "express";
import * as requestService from "../services/request.service.js";
import type { SuccessResponse } from "../types/api.types.js";
import type { RequestList, RequestResponse } from "../types/request.types.js";
import { validate } from "../utils/validate.js";
import {
  requestBodySchema,
  requestQuerySchema,
  statusBodySchema,
} from "../validators/request.validator.js";
import { idParamSchema } from "../validators/resident.validator.js";

export async function getRequests(
  req: Request,
  res: Response<SuccessResponse<RequestList>>
): Promise<void> {
  const query = validate(requestQuerySchema, req.query);
  const data = await requestService.listRequests(query);
  res.status(200).json({ success: true, message: "Requests retrieved", data });
}

export async function getRequestById(
  req: Request,
  res: Response<SuccessResponse<RequestResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const data = await requestService.getRequest(id);
  res.status(200).json({ success: true, message: "Request retrieved", data });
}

export async function createRequest(
  req: Request,
  res: Response<SuccessResponse<RequestResponse>>
): Promise<void> {
  const input = validate(requestBodySchema, req.body);
  const data = await requestService.createRequest(input);
  res.status(201).json({ success: true, message: "Request created", data });
}

export async function updateRequest(
  req: Request,
  res: Response<SuccessResponse<RequestResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const input = validate(requestBodySchema, req.body);
  const data = await requestService.updateRequest(id, input);
  res.status(200).json({ success: true, message: "Request updated", data });
}

export async function changeRequestStatus(
  req: Request,
  res: Response<SuccessResponse<RequestResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const input = validate(statusBodySchema, req.body);
  const data = await requestService.changeStatus(id, input);
  res.status(200).json({ success: true, message: "Request status updated", data });
}

export async function deleteRequest(req: Request, res: Response): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  await requestService.deleteRequest(id);
  res.status(204).send();
}