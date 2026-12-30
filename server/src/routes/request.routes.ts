import { Router } from "express";
import {
  changeRequestStatus,
  createRequest,
  deleteRequest,
  getRequestById,
  getRequests,
  updateRequest,
} from "../controllers/request.controller.js";

const router = Router();

router.get("/", getRequests);
router.get("/:id", getRequestById);
router.post("/", createRequest);
router.put("/:id", updateRequest);
router.patch("/:id/status", changeRequestStatus);
router.delete("/:id", deleteRequest);

export default router;