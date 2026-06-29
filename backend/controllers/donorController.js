// controllers/donorController.js
import Donor from "../models/donorModel.js";
import Facility from "../models/facilityModel.js";
import BloodCamp from "../models/bloodCampModel.js";
import Blood from "../models/bloodModel.js"; // ← was missing, caused crash in markDonation
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// ─────────────────────────────────────────────────────────────────────────────
// DONOR PROFILE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc  Get authenticated donor's full profile
 * @route GET /api/donor/profile
 * @access Private (Donor)
 */
export const getDonorProfile = async (req, res) => {
  try {
    // req.user.id is set by the unified protect middleware
    const donorId = req.user.id;

    const donor = await Donor.findById(donorId)
      .populate({
        path: "donationHistory.facility",
        select: "name address.city address.state",
      })
      .select("-password -__v");

    if (!donor) {
      return res.status(404).json({ success: false, message: "Donor not found" });
    }

    const totalDonations = donor.donationHistory.length;
    const lastDonation = donor.lastDonationDate || null;

    let nextEligibleDate = null;
    if (lastDonation) {
      const next = new Date(lastDonation);
      next.setDate(next.getDate() + 90);
      nextEligibleDate = next;
    }

    const donorProfile = {
      _id: donor._id,
      fullName: donor.fullName,
      email: donor.email,
      phone: donor.phone,
      bloodGroup: donor.bloodGroup,
      age: donor.age,
      gender: donor.gender,
      weight: donor.weight,
      address: donor.address,
      totalDonations,
      lastDonationDate: lastDonation,
      nextEligibleDate,
      // isEligible is a virtual that checks 90-day rule; eligibleToDonate is the manual override
      eligibleToDonate: donor.isEligible && donor.eligibleToDonate,
      donationHistory: donor.donationHistory.map((don) => ({
        id: don._id,
        donationDate: don.donationDate,
        facility: don.facility?.name || "N/A",
        city: don.facility?.address?.city,
        state: don.facility?.address?.state,
        bloodGroup: don.bloodGroup,
        quantity: don.quantity,
        remarks: don.remarks,
        verified: don.verified,
      })),
      createdAt: donor.createdAt,
      updatedAt: donor.updatedAt,
    };

    res.status(200).json({ success: true, donor: donorProfile });
  } catch (error) {
    console.error("Get Donor Profile Error:", error);
    res.status(500).json({ success: false, message: "Error fetching donor profile" });
  }
};

/**
 * @desc  Update authenticated donor's profile
 * @route PUT /api/donor/profile
 * @access Private (Donor)
 */
export const updateDonorProfile = async (req, res) => {
  try {
    const donorId = req.user.id;
    const { fullName, phone, address, age, gender, weight, password } = req.body;

    const donor = await Donor.findById(donorId).select("+password");
    if (!donor) {
      return res.status(404).json({ success: false, message: "Donor not found" });
    }

    // Update only provided fields
    if (fullName !== undefined) donor.fullName = fullName;
    if (phone !== undefined) donor.phone = phone;
    if (age !== undefined) donor.age = age;
    if (gender !== undefined) donor.gender = gender;
    if (weight !== undefined) donor.weight = weight;

    if (address) {
      donor.address.street = address.street || donor.address.street;
      donor.address.city = address.city || donor.address.city;
      donor.address.state = address.state || donor.address.state;
      donor.address.pincode = address.pincode || donor.address.pincode;
    }

    if (password) {
      const salt = await bcrypt.genSalt(12);
      donor.password = await bcrypt.hash(password, salt);
    }

    const updatedDonor = await donor.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      donor: {
        fullName: updatedDonor.fullName,
        email: updatedDonor.email,
        phone: updatedDonor.phone,
        address: updatedDonor.address,
        age: updatedDonor.age,
        gender: updatedDonor.gender,
        weight: updatedDonor.weight,
      },
    });
  } catch (error) {
    console.error("Update Donor Profile Error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: "Validation failed", errors: error.errors });
    }
    res.status(500).json({ success: false, message: "Error updating profile" });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DONOR DASHBOARD STATS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc  Get donor dashboard statistics
 * @route GET /api/donor/stats
 * @access Private (Donor)
 */
export const getDonorStats = async (req, res) => {
  try {
    const donorId = req.user.id;

    const [donorStats] = await Donor.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(donorId) } },
      {
        $project: {
          _id: 0,
          totalDonations: { $size: "$donationHistory" },
          lastDonationDate: { $max: "$donationHistory.donationDate" },
          weight: 1,
          age: 1,
        },
      },
    ]);

    if (!donorStats) {
      return res.status(404).json({ success: false, message: "Donor not found" });
    }

    const { totalDonations, lastDonationDate, age, weight } = donorStats;

    let nextEligibleDonationDate = null;
    let eligibilityStatus = "Eligible";

    if (lastDonationDate) {
      const nextDate = new Date(lastDonationDate);
      nextDate.setDate(nextDate.getDate() + 90);
      nextEligibleDonationDate = nextDate;

      if (nextEligibleDonationDate > new Date()) {
        const remainingDays = Math.ceil(
          (nextEligibleDonationDate - new Date()) / (1000 * 60 * 60 * 24)
        );
        eligibilityStatus = `Ineligible (Cooldown: ${remainingDays} days remaining)`;
      }
    }

    if (age < 18 || age > 65) {
      eligibilityStatus = "Ineligible (Age constraint)";
    } else if (weight < 45) {
      eligibilityStatus = "Ineligible (Weight constraint)";
    }

    res.json({
      success: true,
      dashboard: {
        totalDonations: totalDonations || 0,
        lastDonationDate: lastDonationDate || null,
        nextEligibleDonationDate,
        eligibilityStatus,
      },
    });
  } catch (error) {
    console.error("Get Donor Stats Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch donor statistics" });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DONATION HISTORY
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc  Get paginated donation history for authenticated donor
 * @route GET /api/donor/history
 * @access Private (Donor)
 */
export const getDonorHistory = async (req, res) => {
  try {
    const donorId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const result = await Donor.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(donorId) } },
      { $addFields: { totalHistoryLength: { $size: "$donationHistory" } } },
      { $unwind: "$donationHistory" },
      { $sort: { "donationHistory.donationDate": -1 } },
      { $skip: skip },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: "facilities",
          localField: "donationHistory.facility",
          foreignField: "_id",
          as: "facilityDetails",
        },
      },
      {
        $project: {
          _id: 0,
          donation: "$donationHistory",
          total: "$totalHistoryLength",
          facility: { $arrayElemAt: ["$facilityDetails", 0] },
        },
      },
    ]);

    const total = result.length > 0 ? result[0].total : 0;
    const history = result.map((item) => ({
      id: item.donation._id,
      donationDate: item.donation.donationDate,
      bloodGroup: item.donation.bloodGroup,
      quantity: item.donation.quantity,
      remarks: item.donation.remarks,
      verified: item.donation.verified,
      facility: item.facility?.name || "N/A",
      city: item.facility?.address?.city,
      state: item.facility?.address?.state,
    }));

    res.json({
      success: true,
      history,
      pagination: {
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get Donor History Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch donation history" });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// BLOOD CAMPS (for donors to browse)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc  Get all approved facilities (hospitals and blood labs) for scheduling
 * @route GET /api/donor/facilities
 * @access Private (Donor)
 */
export const getApprovedFacilities = async (req, res) => {
  try {
    const facilities = await Facility.find({
      status: "approved",
    }).select("name email phone address operatingHours is24x7 emergencyServices facilityType");

    res.status(200).json({ success: true, data: facilities });
  } catch (error) {
    console.error("Get Approved Facilities Error:", error);
    res.status(500).json({ success: false, message: "Error fetching facilities" });
  }
};

/**
 * @desc  Get public blood camps with filtering and pagination
 * @route GET /api/donor/camps
 * @access Private (Donor)
 */
export const getDonorCamps = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status && status !== "all") filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [camps, total] = await Promise.all([
      BloodCamp.find(filter)
        .populate("hospital", "name phone address")
        .sort({ date: 1 })
        .skip(skip)
        .limit(parseInt(limit)),
      BloodCamp.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        camps,
        pagination: {
          total,
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get Donor Camps Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch blood camps" });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// BLOOD LAB — DONOR MANAGEMENT (used by blood lab routes)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc  Search donors by name / email / phone
 * @route GET /api/blood-lab/donors/search
 * @access Private (Blood Lab)
 */
export const searchDonor = async (req, res) => {
  try {
    const { term } = req.query;
    if (!term) {
      return res.status(400).json({ success: false, message: "Search term required" });
    }

    const donors = await Donor.find({
      $or: [
        { fullName: { $regex: term, $options: "i" } },
        { email: { $regex: term, $options: "i" } },
        { phone: { $regex: term, $options: "i" } },
      ],
    })
      .select("fullName email phone bloodGroup lastDonationDate donationHistory")
      .limit(20)
      .sort({ lastDonationDate: -1 });

    res.status(200).json({ success: true, donors });
  } catch (err) {
    console.error("Search Donor Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * @desc  Record a donation from a donor at the lab
 * @route POST /api/blood-lab/donors/donate/:id
 * @access Private (Blood Lab)
 */
export const markDonation = async (req, res) => {
  try {
    const donorId = req.params.id;
    const labId = req.user.id;
    const { quantity = 1, remarks = "", bloodGroup } = req.body;

    const donor = await Donor.findById(donorId);
    if (!donor) {
      return res.status(404).json({ success: false, message: "Donor not found" });
    }

    // Enforce 90-day cooldown
    if (donor.lastDonationDate) {
      const lastDonation = new Date(donor.lastDonationDate);
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      if (lastDonation > threeMonthsAgo) {
        return res.status(400).json({
          success: false,
          message: "Donor cannot donate yet. Minimum 3 months required between donations.",
        });
      }
    }

    const bloodType = bloodGroup || donor.bloodGroup;

    donor.lastDonationDate = new Date();
    if (bloodGroup) donor.bloodGroup = bloodGroup;

    donor.donationHistory.push({
      donationDate: new Date(),
      facility: labId,
      bloodGroup: bloodType,
      quantity,
      remarks,
      verified: true,
    });

    await donor.save();

    // Update facility history
    await Facility.findByIdAndUpdate(labId, {
      $push: {
        history: {
          eventType: "Donation",
          description: `Recorded donation from ${donor.fullName} – ${quantity} unit(s) of ${bloodType}`,
          date: new Date(),
        },
      },
    });

    // Add to blood stock
    await addToBloodStock(labId, bloodType, quantity);

    res.status(200).json({
      success: true,
      message: "Donation recorded successfully",
      donor: { _id: donor._id, fullName: donor.fullName, lastDonationDate: donor.lastDonationDate },
    });
  } catch (err) {
    console.error("Mark Donation Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * @desc  Get recent donations at a blood lab
 * @route GET /api/blood-lab/donations/recent
 * @access Private (Blood Lab)
 */
export const getRecentDonations = async (req, res) => {
  try {
    const labId = req.user.id;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());

    const [todayDonations, weekDonations, allDonations, recentDonors] = await Promise.all([
      Donor.countDocuments({
        "donationHistory.facility": labId,
        "donationHistory.donationDate": { $gte: today, $lt: tomorrow },
      }),
      Donor.countDocuments({
        "donationHistory.facility": labId,
        "donationHistory.donationDate": { $gte: weekStart },
      }),
      Donor.aggregate([
        { $unwind: "$donationHistory" },
        { $match: { "donationHistory.facility": new mongoose.Types.ObjectId(labId) } },
        { $count: "total" },
      ]),
      Donor.find({ "donationHistory.facility": labId })
        .select("fullName bloodGroup donationHistory")
        .sort({ "donationHistory.donationDate": -1 })
        .limit(10),
    ]);

    const recentDonations = recentDonors
      .flatMap((donor) =>
        donor.donationHistory
          .filter((d) => d.facility?.toString() === labId.toString())
          .slice(0, 3)
          .map((d) => ({
            donorName: donor.fullName,
            bloodGroup: d.bloodGroup,
            quantity: d.quantity,
            date: d.donationDate,
            remarks: d.remarks,
          }))
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    res.json({
      success: true,
      stats: {
        today: todayDonations,
        thisWeek: weekDonations,
        total: allDonations[0]?.total || 0,
      },
      donations: recentDonations,
    });
  } catch (err) {
    console.error("Get Recent Donations Error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch recent donations" });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Internal helper to upsert blood stock after a donation.
 */
const addToBloodStock = async (labId, bloodType, quantity) => {
  try {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 42);

    let stock = await Blood.findOne({ bloodGroup: bloodType, bloodLab: labId });
    if (stock) {
      stock.quantity += quantity;
      stock.expiryDate = expiryDate;
      await stock.save();
    } else {
      await Blood.create({ bloodGroup: bloodType, quantity, expiryDate, bloodLab: labId });
    }
  } catch (error) {
    console.error("Add to Blood Stock Error:", error);
  }
};