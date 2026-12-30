import { Router } from "express";
import {
  createDocumentType,
  deleteDocumentType,
  getDocumentTypeById,
  getDocumentTypes,
  updateDocumentType,
} from "../controllers/documentType.controller.js";

const router = Router();

router.get("/", getDocumentTypes);
router.get("/:id", getDocumentTypeById);
router.post("/", createDocumentType);
router.put("/:id", updateDocumentType);
router.delete("/:id", deleteDocumentType);

export default router;