import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import authRoutes from "./auth.routes.js";
import documentTypeRoutes from "./documentType.routes.js";
import healthRoutes from "./health.routes.js";
import reportRoutes from "./report.routes.js";
import requestRoutes from "./request.routes.js";
import residentRoutes from "./resident.routes.js";
import userRoutes from "./user.routes.js";

// All API routes are registered here
const router = Router();

// Public
router.use("/health", healthRoutes);
router.use("/auth", authRoutes);

// Login required
router.use("/residents", authenticate, residentRoutes);
router.use("/document-types", authenticate, documentTypeRoutes);
router.use("/requests", authenticate, requestRoutes);
router.use("/reports", authenticate, reportRoutes);

// Admin only
router.use("/users", authenticate, authorize("ADMIN"), userRoutes);

export default router;