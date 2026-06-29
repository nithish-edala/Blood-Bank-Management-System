// controllers/authContoller.js  (keeping original filename to avoid import changes)
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Donor from "../models/donorModel.js";
import Facility from "../models/facilityModel.js";
import Admin from "../models/adminModel.js";

// ─── Token Helper ─────────────────────────────────────────────────────────────

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// ─────────────────────────────────────────────────────────────────────────────
// REGISTER (Unified)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc  Register a new donor or facility (hospital / blood-lab)
 * @route POST /api/auth/register
 * @access Public
 */
export const register = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({ success: false, message: "Role is required" });
    }

    let user;

    if (role === "donor") {
      // Check if donor with email already exists
      const existing = await Donor.findOne({ email: req.body.email });
      if (existing) {
        return res.status(409).json({ success: false, message: "Email already registered" });
      }
      user = await Donor.create(req.body);
    } else if (role === "hospital" || role === "blood-lab") {
      // Check if facility with email or registration number already exists
      const existing = await Facility.findOne({
        $or: [
          { email: req.body.email },
          { registrationNumber: req.body.registrationNumber },
        ],
      });
      if (existing) {
        const field = existing.email === req.body.email ? "Email" : "Registration number";
        return res.status(409).json({ success: false, message: `${field} already registered` });
      }
      user = await Facility.create(req.body);
    } else {
      return res.status(400).json({ success: false, message: "Invalid role. Must be donor, hospital, or blood-lab" });
    }

    // Donors get a token immediately; facilities wait for admin approval
    const token = role === "donor" ? generateToken(user._id, user.role) : null;

    res.status(201).json({
      success: true,
      message:
        role === "donor"
          ? "Donor registered successfully!"
          : "Facility registered successfully. Please wait for admin approval before logging in.",
      ...(token && { token }),
      user: { id: user._id, email: user.email, role: user.role },
      redirect: role === "donor" ? "/donor" : "/login",
    });
  } catch (error) {
    console.error("Registration Error:", error);

    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({ success: false, message: `${field} already registered` });
    }
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }

    res.status(500).json({ success: false, message: "Registration failed. Please try again." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN (Unified)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc  Login for all user types (donor, admin, hospital, blood-lab)
 * @route POST /api/auth/login
 * @access Public
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    // Search across all collections in order of likelihood
    let user =
      (await Donor.findOne({ email }).select("+password")) ||
      (await Admin.findOne({ email }).select("+password")) ||
      (await Facility.findOne({ email }).select("+password"));

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // Verify password using bcrypt
    const isMatch = await bcrypt.compare(password.trim(), user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // Facility must be approved to log in
    if (user instanceof Facility) {
      if (user.status === "pending") {
        return res.status(403).json({
          success: false,
          message: "Your account is awaiting admin approval. Please check back later.",
        });
      }
      if (user.status === "rejected") {
        return res.status(403).json({
          success: false,
          message: "Your account registration was rejected. Please contact support.",
        });
      }
    }

    // Update last login & facility history
    user.lastLogin = new Date();
    if (user instanceof Facility) {
      user.history.push({
        eventType: "Login",
        description: "Facility logged in",
        date: new Date(),
      });
      if (user.history.length > 50) user.history = user.history.slice(-50);
    }
    await user.save();

    // Generate JWT
    const token = generateToken(user._id, user.role);

    // Role → redirect path
    const redirectMap = {
      donor: "/donor",
      hospital: "/hospital",
      "blood-lab": "/lab",
      admin: "/admin",
      superadmin: "/admin",
    };

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.fullName || user.name,
        status: user.status,
      },
      redirect: redirectMap[user.role] || "/",
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Login failed. Please try again." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET PROFILE (for currently authenticated user)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc  Fetch current user's profile
 * @route GET /api/auth/profile
 * @access Private (any authenticated user)
 */
export const getProfile = async (req, res) => {
  try {
    const { id, role } = req.user;
    let user = null;

    if (role === "donor") {
      user = await Donor.findById(id).select("-password -__v");
    } else if (role === "admin" || role === "superadmin") {
      user = await Admin.findById(id).select("-password -__v");
    } else {
      user = await Facility.findById(id).select("-password -__v");
    }

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ success: false, message: "Error fetching profile" });
  }
};
