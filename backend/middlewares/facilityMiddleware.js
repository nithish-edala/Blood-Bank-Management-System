// middlewares/facilityMiddleware.js
// ─── Facility-specific Auth Middleware ────────────────────────────────────────
// Extends the unified protect middleware with facility-type role enforcement.
// Prevents cross-role access (e.g., a hospital token accessing blood-lab routes).

import { protect, authorize } from "./authMiddleware.js";

/**
 * @desc  Protect any facility route (hospital OR blood-lab)
 */
export const protectFacility = [protect, authorize("hospital", "blood-lab")];

/**
 * @desc  Protect routes that ONLY hospitals should access
 */
export const protectHospital = [protect, authorize("hospital")];

/**
 * @desc  Protect routes that ONLY blood labs should access
 */
export const protectBloodLab = [protect, authorize("blood-lab")];
