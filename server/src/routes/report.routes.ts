import { Router } from "express";
import { getDashboard, getSummary } from "../controllers/report.controller.js";

const router = Router();

router.get("/dashboard", getDashboard);
router.get("/summary", getSummary);

export default router;