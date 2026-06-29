// controllers/adminController.js
import Donor from "../models/donorModel.js";
import Facility from "../models/facilityModel.js";
import BloodCamp from "../models/bloodCampModel.js";
import Appointment from "../models/appointmentModel.js"; // imported for appointments/donations

/**
 * @desc  Get Admin Dashboard Overview Stats
 * @route GET /api/admin/dashboard
 * @access Private (Admin)
 */
export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    // Donors eligible = last donation was >90 days ago OR never donated
    const ninetyDaysAgo = new Date(today);
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const [
      totalDonors,
      totalFacilities,
      pendingFacilities,
      approvedFacilities,
      activeDonors,
      upcomingCamps,
      donors,
    ] = await Promise.all([
      Donor.countDocuments(),
      Facility.countDocuments(),
      Facility.countDocuments({ status: "pending" }),
      Facility.countDocuments({ status: "approved" }),
      // Active donors: donated recently OR never donated (isEligible is a virtual — can't query it)
      Donor.countDocuments({ isActive: true }),
      BloodCamp.countDocuments({
        status: "Upcoming",
        date: { $gte: today },
      }),
      Donor.find({}, "donationHistory"),
    ]);

    const totalDonations = donors.reduce(
      (sum, donor) => sum + (donor.donationHistory?.length || 0),
      0
    );

    res.status(200).json({
      success: true,
      totalDonors,
      totalFacilities,
      approvedFacilities,
      pendingFacilities,
      totalDonations,
      activeDonors,
      upcomingCamps,
    });
  } catch (err) {
    console.error("Admin Stats Error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch stats" });
  }
};

/**
 * @desc  Get All Donors
 * @route GET /api/admin/donors
 * @access Private (Admin)
 */
export const getAllDonors = async (req, res) => {
  try {
    const donors = await Donor.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, donors });
  } catch (err) {
    console.error("Get All Donors Error:", err);
    res.status(500).json({ success: false, message: "Error fetching donors" });
  }
};

/**
 * @desc  Get All Facilities
 * @route GET /api/admin/facilities
 * @access Private (Admin)
 */
export const getAllFacilities = async (req, res) => {
  try {
    const facilities = await Facility.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, facilities });
  } catch (err) {
    console.error("Get All Facilities Error:", err);
    res.status(500).json({ success: false, message: "Error fetching facilities" });
  }
};

/**
 * @desc  Approve a Facility
 * @route PUT /api/admin/facility/approve/:id
 * @access Private (Admin)
 */
export const approveFacility = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id);
    if (!facility) {
      return res.status(404).json({ success: false, message: "Facility not found" });
    }

    facility.status = "approved";
    facility.approvedBy = req.user.id;
    facility.approvedAt = new Date();
    facility.history.push({
      eventType: "Verification",
      description: "Facility approved by admin",
      date: new Date(),
    });
    await facility.save();

    res.status(200).json({
      success: true,
      message: "Facility approved successfully",
      facility: { _id: facility._id, name: facility.name, status: facility.status },
    });
  } catch (err) {
    console.error("Facility Approval Error:", err);
    res.status(500).json({ success: false, message: "Error approving facility" });
  }
};

/**
 * @desc  Reject a Facility
 * @route PUT /api/admin/facility/reject/:id
 * @access Private (Admin)
 */
export const rejectFacility = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id);
    if (!facility) {
      return res.status(404).json({ success: false, message: "Facility not found" });
    }

    const { rejectionReason } = req.body;
    if (!rejectionReason) {
      return res.status(400).json({ success: false, message: "Rejection reason is required" });
    }

    facility.status = "rejected";
    facility.rejectionReason = rejectionReason;
    facility.history.push({
      eventType: "Verification",
      description: `Facility rejected: ${rejectionReason}`,
      date: new Date(),
    });
    await facility.save();

    res.status(200).json({
      success: true,
      message: "Facility rejected",
      facility: { _id: facility._id, name: facility.name, status: facility.status },
    });
  } catch (err) {
    console.error("Facility Rejection Error:", err);
    res.status(500).json({ success: false, message: "Error rejecting facility" });
  }
};

/**
 * @desc  Get All Donations/Appointments
 * @route GET /api/admin/donations
 * @access Private (Admin)
 */
export const getAllDonations = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("donor", "fullName email phone bloodGroup age")
      .populate("facility", "name city state type")
      .sort({ date: -1 });
    res.status(200).json({ success: true, donations: appointments });
  } catch (err) {
    console.error("Get All Donations Error:", err);
    res.status(500).json({ success: false, message: "Error fetching donations" });
  }
};

/**
 * @desc  Get All Blood Camps
 * @route GET /api/admin/camps
 * @access Private (Admin)
 */
export const getAllCamps = async (req, res) => {
  try {
    const camps = await BloodCamp.find()
      .populate("organizer", "name city state email")
      .sort({ date: -1 });
    res.status(200).json({ success: true, camps });
  } catch (err) {
    console.error("Get All Camps Error:", err);
    res.status(500).json({ success: false, message: "Error fetching camps" });
  }
};