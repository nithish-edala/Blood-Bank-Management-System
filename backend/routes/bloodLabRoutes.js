import express from "express";
import {
  createBloodCamp,
  deleteBloodCamp,
  getBloodLabCamps,
  getBloodLabDashboard,
  getBloodLabHistory,
  updateBloodCamp,
  updateCampStatus,
  addBloodStock,
  removeBloodStock,
  getBloodStock,
  updateBloodRequestStatus,
  getLabBloodRequests,
  getAllLabs,
} from "../controllers/bloodLabController.js";
import {
  getRecentDonations,
  markDonation,
  searchDonor,
} from "../controllers/donorController.js";
import { protectBloodLab } from "../middlewares/facilityMiddleware.js";

const router = express.Router();

// Dashboard
router.get("/dashboard", protectBloodLab, getBloodLabDashboard);
router.get("/history", protectBloodLab, getBloodLabHistory);

// Blood camp management
router.post("/camps", protectBloodLab, createBloodCamp);
router.get("/camps", protectBloodLab, getBloodLabCamps);
router.put("/camps/:id", protectBloodLab, updateBloodCamp);
router.patch("/camps/:id/status", protectBloodLab, updateCampStatus);
router.delete("/camps/:id", protectBloodLab, deleteBloodCamp);

// Blood stock management
router.post("/blood/add", protectBloodLab, addBloodStock);
router.post("/blood/remove", protectBloodLab, removeBloodStock);
router.get("/blood/stock", protectBloodLab, getBloodStock);

// Blood request management (lab receives & acts on hospital requests)
router.get("/blood/requests", protectBloodLab, getLabBloodRequests);
router.put("/blood/requests/:id", protectBloodLab, updateBloodRequestStatus);

// List approved labs (for hospital use — still requires blood-lab token here?
// Actually hospitals need this list, so we move this to facility routes)
router.get("/labs", protectBloodLab, getAllLabs);

// Donor management for labs
router.get("/donors/search", protectBloodLab, searchDonor);
router.post("/donors/donate/:id", protectBloodLab, markDonation);
router.get("/donations/recent", protectBloodLab, getRecentDonations);

export default router;