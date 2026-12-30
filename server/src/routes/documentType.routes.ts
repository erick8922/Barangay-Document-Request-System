import { Router } from "express";
import {
  createDocumentType,
  deleteDocumentType,
  getDocumentTypeById,
  getDocumentTypes,
  updateDocumentType,
} from "../controllers/documentType.controller.js";
import { authorize } from "../middleware/auth.middleware.js";

const router = Router();

// Staff can view; only an admin can change
router.get("/", getDocumentTypes);
router.get("/:id", getDocumentTypeById);
router.post("/", authorize("ADMIN"), createDocumentType);
router.put("/:id", authorize("ADMIN"), updateDocumentType);
router.delete("/:id", authorize("ADMIN"), deleteDocumentType);

export default router;