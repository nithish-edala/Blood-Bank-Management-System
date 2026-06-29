// middlewares/adminMiddleware.js
// ─── Admin Auth Middleware ────────────────────────────────────────────────────

import { protect, authorize } from "./authMiddleware.js";

/**
 * @desc  Protect admin-only routes
 */
export const protectAdmin = [protect, authorize("admin", "superadmin")];
