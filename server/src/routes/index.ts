import { Router } from "express";
import healthRoutes from "./health.routes.js";

// All API routes are registered here
const router = Router();

router.use("/health", healthRoutes);

export default router;