import { Router } from "express";
import documentTypeRoutes from "./documentType.routes.js";
import healthRoutes from "./health.routes.js";
import requestRoutes from "./request.routes.js";
import residentRoutes from "./resident.routes.js";

// All API routes are registered here
const router = Router();

router.use("/health", healthRoutes);
router.use("/residents", residentRoutes);
router.use("/document-types", documentTypeRoutes);
router.use("/requests", requestRoutes);

export default router;