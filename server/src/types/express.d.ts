import type { AuthUser } from "./auth.types.js";

// Adds req.user to Express, set by the authenticate middleware
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}