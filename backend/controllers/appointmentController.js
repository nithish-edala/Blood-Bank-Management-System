import Appointment from "../models/appointmentModel.js";
import Facility from "../models/facilityModel.js";
import Donor from "../models/donorModel.js";
import mongoose from "mongoose";

// @desc    Schedule a blood donation appointment
// @route   POST /api/donor/schedule
// @access  Private (Donor)
export const createAppointment = async (req, res) => {
  try {
    const donorId = req.user.id;
    const { facilityId, date, timeSlot } = req.body;

    if (!facilityId || !date || !timeSlot) {
      return res.status(400).json({ success: false, message: "Please provide facility, date, and time slot" });
    }

    const facility = await Facility.findById(facilityId);
    if (!facility) {
      return res.status(404).json({ success: false, message: "Facility not found" });
    }

    const donor = await Donor.findById(donorId);
    if (!donor) {
      return res.status(404).json({ success: false, message: "Donor not found" });
    }

    // Check if donor is eligible
    if (donor.lastDonationDate) {
      const nextDate = new Date(donor.lastDonationDate);
      nextDate.setDate(nextDate.getDate() + 90);
      if (new Date(date) < nextDate) {
        return res.status(400).json({ success: false, message: "You are not eligible to donate on this date due to the 90-day cooldown." });
      }
    }

    const appointment = await Appointment.create({
      donor: donorId,
      facility: facilityId,
      date: new Date(date),
      timeSlot,
      bloodGroup: donor.bloodGroup,
      status: "Scheduled"
    });

    res.status(201).json({
      success: true,
      message: "Appointment scheduled successfully",
      appointment
    });
  } catch (error) {
    console.error("Create Appointment Error:", error);
    res.status(500).json({ success: false, message: "Failed to schedule appointment" });
  }
};

// @desc    Get appointments for a donor
// @route   GET /api/donor/appointments
// @access  Private (Donor)
export const getDonorAppointments = async (req, res) => {
  try {
    const donorId = req.user.id;
    const appointments = await Appointment.find({ donor: donorId })
      .populate("facility", "name address phone facilityType")
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      appointments
    });
  } catch (error) {
    console.error("Get Donor Appointments Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch appointments" });
  }
};

// @desc    Get appointments for a facility
// @route   GET /api/facility/appointments
// @access  Private (Facility)
export const getFacilityAppointments = async (req, res) => {
  try {
    const facilityId = req.user.id;
    const appointments = await Appointment.find({ facility: facilityId })
      .populate("donor", "fullName email phone bloodGroup age")
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      appointments
    });
  } catch (error) {
    console.error("Get Facility Appointments Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch appointments" });
  }
};

// @desc    Update appointment status
// @route   PATCH /api/facility/appointment/:id
// @access  Private (Facility)
export const updateAppointmentStatus = async (req, res) => {
  try {
    const facilityId = req.user.id;
    const { status, notes } = req.body;
    
    const appointment = await Appointment.findOne({ _id: req.params.id, facility: facilityId });
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    if (status) appointment.status = status;
    if (notes) appointment.notes = notes;

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      appointment
    });
  } catch (error) {
    console.error("Update Appointment Error:", error);
    res.status(500).json({ success: false, message: "Failed to update appointment" });
  }
};
