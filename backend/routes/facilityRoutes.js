import express from "express";
import {
  getAllLabs,
  getFacilityDashboard,
  getProfile,
  updateProfile,
} from "../controllers/facilityController.js";
import {
  getFacilityAppointments,
  updateAppointmentStatus
} from "../controllers/appointmentController.js";
import { protectFacility } from "../middlewares/facilityMiddleware.js";

const router = express.Router();

// Shared facility routes accessible by both hospitals AND blood labs
router.get("/dashboard", protectFacility, getFacilityDashboard);
router.get("/profile", protectFacility, getProfile);
router.put("/profile", protectFacility, updateProfile);

// List all approved blood labs (used by hospitals to pick a lab)
router.get("/labs", protectFacility, getAllLabs);

// Appointments management
router.get("/appointments", protectFacility, getFacilityAppointments);
router.patch("/appointment/:id", protectFacility, updateAppointmentStatus);

export default router;
