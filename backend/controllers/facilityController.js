// controllers/facilityController.js
import Facility from "../models/facilityModel.js";
import bcrypt from "bcryptjs";

/**
 * @desc  Get facility profile
 * @route GET /api/facility/profile
 * @access Private (Facility)
 */
export const getProfile = async (req, res) => {
  try {
    const facility = await Facility.findById(req.user.id).select("-password -__v").lean();

    if (!facility) {
      return res.status(404).json({ success: false, message: "Facility not found" });
    }

    res.status(200).json({ success: true, facility });
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ success: false, message: "Server error while fetching profile" });
  }
};

/**
 * @desc  Update facility profile
 * @route PUT /api/facility/profile
 * @access Private (Facility)
 */
export const updateProfile = async (req, res) => {
  try {
    const facilityId = req.user.id;
    const updates = { ...req.body };

    // Validate facility exists
    const existingFacility = await Facility.findById(facilityId);
    if (!existingFacility) {
      return res.status(404).json({ success: false, message: "Facility not found" });
    }

    // Only allow these fields to be updated by the facility user
    const allowedFields = [
      "name", "phone", "emergencyContact", "operatingHours",
      "is24x7", "emergencyServices",
    ];

    const filteredUpdates = {};
    allowedFields.forEach((key) => {
      if (updates[key] !== undefined) {
        filteredUpdates[key] = updates[key];
      }
    });

    // Merge address subdocument to avoid overwriting unset fields
    if (updates.address && typeof updates.address === "object") {
      filteredUpdates.address = {
        ...existingFacility.address.toObject(),
        ...updates.address,
      };
    }

    // Handle password change securely
    if (updates.password) {
      if (updates.password.length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
      }
      const salt = await bcrypt.genSalt(12);
      filteredUpdates.password = await bcrypt.hash(updates.password, salt);
    }

    // Push history event and apply updates
    const updatedFacility = await Facility.findByIdAndUpdate(
      facilityId,
      {
        $set: filteredUpdates,
        $push: {
          history: {
            eventType: "Profile Update",
            description: "Facility profile updated by user",
            date: new Date(),
          },
        },
      },
      { new: true, runValidators: true, select: "-password -__v" }
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      facility: updatedFacility,
    });
  } catch (error) {
    console.error("Update Facility Profile Error:", error);

    if (error.name === "ValidationError") {
      const validationErrors = {};
      for (let field in error.errors) {
        validationErrors[field] = error.errors[field].message;
      }
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validationErrors,
      });
    }

    res.status(500).json({ success: false, message: "Failed to update profile" });
  }
};

/**
 * @desc  Facility dashboard overview stats
 * @route GET /api/facility/dashboard
 * @access Private (Facility)
 */
export const getFacilityDashboard = async (req, res) => {
  try {
    const facility = await Facility.findById(req.user.id)
      .select("name history facilityType status")
      .lean();

    if (!facility) {
      return res.status(404).json({ success: false, message: "Facility not found" });
    }

    const totalCamps = facility.history.filter((h) => h.eventType === "Blood Camp").length;
    const recentHistory = [...facility.history]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.status(200).json({
      success: true,
      facility: facility.name,
      facilityType: facility.facilityType,
      status: facility.status,
      stats: {
        totalCamps,
        totalHistory: facility.history.length,
        recentHistory,
      },
    });
  } catch (error) {
    console.error("Facility Dashboard Error:", error);
    res.status(500).json({ success: false, message: "Error fetching dashboard data" });
  }
};

/**
 * @desc  Get all approved blood labs
 * @route GET /api/facility/labs  OR  /api/hospital/labs
 * @access Private (Facility / Hospital)
 */
export const getAllLabs = async (req, res) => {
  try {
    const labs = await Facility.find({
      facilityType: "blood-lab",
      status: "approved",
    }).select("name email phone address operatingHours is24x7 emergencyServices");

    res.status(200).json({ success: true, labs });
  } catch (error) {
    console.error("Get Labs Error:", error);
    res.status(500).json({ success: false, message: "Error fetching blood labs" });
  }
};