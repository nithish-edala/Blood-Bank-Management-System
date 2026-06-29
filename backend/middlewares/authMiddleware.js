// middlewares/authMiddleware.js
// ─── Unified Authentication & Authorization Middleware ────────────────────────
// All routes use req.user = { id, role } after this middleware.
// Supports all user types: donor, admin, hospital, blood-lab

import jwt from "jsonwebtoken";
import Donor from "../models/donorModel.js";
import Admin from "../models/adminModel.js";
import Facility from "../models/facilityModel.js";

/**
 * @desc  Verify JWT and attach req.user = { id, role }
 *        Works for ALL user types (donor, admin, hospital, blood-lab)
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Look up the user in the appropriate collection based on role in token
    let user = null;
    const { id, role } = decoded;

    if (role === "donor") {
      user = await Donor.findById(id).select("-password");
    } else if (role === "admin" || role === "superadmin") {
      user = await Admin.findById(id).select("-password");
    } else if (role === "hospital" || role === "blood-lab") {
      user = await Facility.findById(id).select("-password");
    } else {
      return res.status(401).json({ success: false, message: "Invalid token role" });
    }

    if (!user) {
      return res.status(401).json({ success: false, message: "User not found or token invalid" });
    }

    // Attach a consistent req.user object used by all controllers
    req.user = { id: user._id, role: user.role };
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token has expired. Please log in again." });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }
    console.error("Auth Middleware Error:", error);
    return res.status(401).json({ success: false, message: "Authentication failed" });
  }
};

/**
 * @desc  Role-based authorization — call after protect()
 * @example router.get("/admin-only", protect, authorize("admin"), handler)
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${allowedRoles.join(", ")}`,
      });
    }
    next();
  };
};
