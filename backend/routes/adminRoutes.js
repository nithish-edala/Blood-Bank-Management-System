import express from "express";
import { protectAdmin } from "../middlewares/adminMiddleware.js";
import {
  getAllFacilities,
  approveFacility,
  rejectFacility,
  getDashboardStats,
  getAllDonors,
  getAllDonations,
  getAllCamps,
} from "../controllers/adminController.js";

const router = express.Router();

// All admin routes are protected — must have admin or superadmin role
router.get("/dashboard", protectAdmin, getDashboardStats);
router.get("/facilities", protectAdmin, getAllFacilities);
router.put("/facility/approve/:id", protectAdmin, approveFacility);
router.put("/facility/reject/:id", protectAdmin, rejectFacility);
router.get("/donors", protectAdmin, getAllDonors);
router.get("/donations", protectAdmin, getAllDonations);
router.get("/camps", protectAdmin, getAllCamps);

export default router;
