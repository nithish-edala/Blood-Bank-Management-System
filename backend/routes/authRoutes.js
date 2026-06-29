import express from "express";
import { register, login, getProfile } from "../controllers/authContoller.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected — any authenticated user can fetch their own profile
router.get("/profile", protect, getProfile);

export default router;
