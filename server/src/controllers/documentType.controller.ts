import type { Request, Response } from "express";
import * as documentTypeService from "../services/documentType.service.js";
import type { SuccessResponse } from "../types/api.types.js";
import type {
  DocumentTypeList,
  DocumentTypeResponse,
} from "../types/documentType.types.js";
import { validate } from "../utils/validate.js";
import {
  createDocumentTypeSchema,
  documentTypeQuerySchema,
  updateDocumentTypeSchema,
} from "../validators/documentType.validator.js";
import { idParamSchema } from "../validators/resident.validator.js";

export async function getDocumentTypes(
  req: Request,
  res: Response<SuccessResponse<DocumentTypeList>>
): Promise<void> {
  const query = validate(documentTypeQuerySchema, req.query);
  const data = await documentTypeService.listDocumentTypes(query);
  res.status(200).json({ success: true, message: "Document types retrieved", data });
}

export async function getDocumentTypeById(
  req: Request,
  res: Response<SuccessResponse<DocumentTypeResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const data = await documentTypeService.getDocumentType(id);
  res.status(200).json({ success: true, message: "Document type retrieved", data });
}

export async function createDocumentType(
  req: Request,
  res: Response<SuccessResponse<DocumentTypeResponse>>
): Promise<void> {
  const input = validate(createDocumentTypeSchema, req.body);
  const data = await documentTypeService.createDocumentType(input);
  res.status(201).json({ success: true, message: "Document type created", data });
}

export async function updateDocumentType(
  req: Request,
  res: Response<SuccessResponse<DocumentTypeResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const input = validate(updateDocumentTypeSchema, req.body);
  const data = await documentTypeService.updateDocumentType(id, input);
  res.status(200).json({ success: true, message: "Document type updated", data });
}

export async function deleteDocumentType(req: Request, res: Response): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  await documentTypeService.deleteDocumentType(id);
  res.status(204).send();
}