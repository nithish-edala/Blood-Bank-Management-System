import express from "express";
import {
  getDonorCamps,
  getDonorHistory,
  getDonorProfile,
  getDonorStats,
  updateDonorProfile,
  getApprovedFacilities,
} from "../controllers/donorController.js";
import {
  createAppointment,
  getDonorAppointments
} from "../controllers/appointmentController.js";
import { protectDonor } from "../middlewares/donorMiddleware.js";

const router = express.Router();

// All donor routes require donor authentication
router.get("/profile", protectDonor, getDonorProfile);
router.put("/profile", protectDonor, updateDonorProfile);
router.get("/camps", protectDonor, getDonorCamps);
router.get("/facilities", protectDonor, getApprovedFacilities);
router.get("/history", protectDonor, getDonorHistory);
router.get("/stats", protectDonor, getDonorStats);
router.post("/schedule", protectDonor, createAppointment);
router.get("/appointments", protectDonor, getDonorAppointments);

export default router;
