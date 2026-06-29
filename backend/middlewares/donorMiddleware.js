// middlewares/donorMiddleware.js
// ─── Donor Auth Middleware ────────────────────────────────────────────────────
// Thin wrapper around the unified protect + authorize middleware.
// Controllers use req.user.id consistently.

import { protect, authorize } from "./authMiddleware.js";

/**
 * @desc  Protect donor-only routes
 */
export const protectDonor = [protect, authorize("donor")];
