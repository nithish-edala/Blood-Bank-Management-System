// routes/campRoutes.js
// ─── Blood Camp Routes ─────────────────────────────────────────────────────────
// Uses the unified middleware (protect + authorize) from middlewares/ folder.

import express from "express";
import Camp from "../models/CampModel.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

// GET all upcoming camps — all authenticated users can view
router.get("/", protect, async (req, res) => {
  try {
    const camps = await Camp.find({ status: "upcoming" })
      .populate("hospital", "name address phone")
      .sort({ date: 1 });
    res.json({ success: true, camps });
  } catch (error) {
    console.error("Get camps error:", error);
    res.status(500).json({ success: false, message: "Server error while fetching camps" });
  }
});

// POST create new camp — hospital and admin only
router.post("/", protect, authorize("hospital", "admin"), async (req, res) => {
  try {
    const { name, description, location, date, capacity } = req.body;
    if (!name || !location || !date || !capacity) {
      return res.status(400).json({ success: false, message: "name, location, date and capacity are required" });
    }
    const camp = await Camp.create({
      hospital: req.user.id,
      name,
      description,
      location,
      date,
      capacity,
    });
    res.status(201).json({ success: true, message: "Camp created successfully", camp });
  } catch (error) {
    console.error("Create camp error:", error);
    res.status(500).json({ success: false, message: "Server error while creating camp" });
  }
});

// GET hospital's own camps
router.get("/my-camps", protect, authorize("hospital", "admin"), async (req, res) => {
  try {
    const camps = await Camp.find({ hospital: req.user.id }).sort({ date: -1 });
    res.json({ success: true, camps });
  } catch (error) {
    console.error("Get hospital camps error:", error);
    res.status(500).json({ success: false, message: "Server error while fetching camps" });
  }
});

// PUT update camp — hospital or admin only
router.put("/:id", protect, authorize("hospital", "admin"), async (req, res) => {
  try {
    const camp = await Camp.findOneAndUpdate(
      { _id: req.params.id, hospital: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!camp) {
      return res.status(404).json({ success: false, message: "Camp not found" });
    }
    res.json({ success: true, message: "Camp updated successfully", camp });
  } catch (error) {
    console.error("Update camp error:", error);
    res.status(500).json({ success: false, message: "Server error while updating camp" });
  }
});

// DELETE camp — hospital or admin only
router.delete("/:id", protect, authorize("hospital", "admin"), async (req, res) => {
  try {
    const camp = await Camp.findOneAndDelete({ _id: req.params.id, hospital: req.user.id });
    if (!camp) {
      return res.status(404).json({ success: false, message: "Camp not found" });
    }
    res.json({ success: true, message: "Camp deleted successfully" });
  } catch (error) {
    console.error("Delete camp error:", error);
    res.status(500).json({ success: false, message: "Server error while deleting camp" });
  }
});

export default router;
