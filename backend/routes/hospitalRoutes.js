import express from "express";
import { protectHospital } from "../middlewares/facilityMiddleware.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";
import {
  hospitalRequestBlood,
  getHospitalRequests,
  getHospitalDashboard,
  getHospitalStock,
  getHospitalHistory,
  getAllDonors,
  logContactAttempt,
} from "../controllers/hospitalController.js";
import { getAllLabs } from "../controllers/facilityController.js";

const router = express.Router();

// Blood request management
router.post("/blood/request", protectHospital, hospitalRequestBlood);
router.get("/blood/requests", protectHospital, getHospitalRequests);

// Dashboard & inventory
router.get("/dashboard", protectHospital, getHospitalDashboard);
router.get("/blood/stock", protectHospital, getHospitalStock);
router.get("/history", protectHospital, getHospitalHistory);

// Donor directory
router.get("/donors", protectHospital, getAllDonors);
router.post("/donors/:id/contact", protectHospital, logContactAttempt);

// Labs listing — hospitals need to pick a lab when requesting blood
router.get("/labs", protectHospital, getAllLabs);

export default router;