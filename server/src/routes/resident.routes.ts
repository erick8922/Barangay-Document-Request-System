import { Router } from "express";
import {
  createResident,
  deleteResident,
  getResidentById,
  getResidents,
  updateResident,
} from "../controllers/resident.controller.js";

const router = Router();

router.get("/", getResidents);
router.get("/:id", getResidentById);
router.post("/", createResident);
router.put("/:id", updateResident);
router.delete("/:id", deleteResident);

export default router;