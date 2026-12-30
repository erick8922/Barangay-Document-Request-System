import type { Request, Response } from "express";
import * as userService from "../services/user.service.js";
import type { SuccessResponse } from "../types/api.types.js";
import type { UserList, UserResponse } from "../types/user.types.js";
import { AppError } from "../utils/AppError.js";
import { validate } from "../utils/validate.js";
import { idParamSchema } from "../validators/resident.validator.js";
import {
  createUserSchema,
  updateUserSchema,
  userQuerySchema,
} from "../validators/user.validator.js";

function currentUserId(req: Request): number {
  if (!req.user) {
    throw new AppError(401, "Please log in first");
  }
  return req.user.id;
}

export async function getUsers(
  req: Request,
  res: Response<SuccessResponse<UserList>>
): Promise<void> {
  const query = validate(userQuerySchema, req.query);
  const data = await userService.listUsers(query);
  res.status(200).json({ success: true, message: "Users retrieved", data });
}

export async function getUserById(
  req: Request,
  res: Response<SuccessResponse<UserResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const data = await userService.getUser(id);
  res.status(200).json({ success: true, message: "User retrieved", data });
}

export async function createUser(
  req: Request,
  res: Response<SuccessResponse<UserResponse>>
): Promise<void> {
  const input = validate(createUserSchema, req.body);
  const data = await userService.createUser(input);
  res.status(201).json({ success: true, message: "User created", data });
}

export async function updateUser(
  req: Request,
  res: Response<SuccessResponse<UserResponse>>
): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  const input = validate(updateUserSchema, req.body);
  const data = await userService.updateUser(id, input, currentUserId(req));
  res.status(200).json({ success: true, message: "User updated", data });
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  const { id } = validate(idParamSchema, req.params);
  await userService.deleteUser(id, currentUserId(req));
  res.status(204).send();
}