import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import { toast } from "react-hot-toast";
import { Calendar, MapPin, Clock, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ScheduleDonation = () => {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    facilityId: "",
    date: "",
    timeSlot: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const timeSlots = [
    "09:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "01:00 PM - 02:00 PM",
    "02:00 PM - 03:00 PM",
    "03:00 PM - 04:00 PM",
    "04:00 PM - 05:00 PM",
  ];

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const response = await api.get("/donor/facilities");
        setFacilities(response.data.data || []);
      } catch (error) {
        console.error("Error fetching facilities:", error);
        toast.error("Failed to load facilities");
      } finally {
        setLoading(false);
      }
    };
    fetchFacilities();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.facilityId || !formData.date || !formData.timeSlot) {
      toast.error("Please fill all fields");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/donor/schedule", formData);
      toast.success("Appointment scheduled successfully!");
      navigate("/donor"); // redirect to dashboard
    } catch (error) {
      console.error("Error scheduling:", error);
      toast.error(error.response?.data?.message || "Failed to schedule appointment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <button 
        onClick={() => navigate("/donor")}
        className="flex items-center gap-2 text-gray-600 hover:text-red-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-lg border border-red-50 p-6 md:p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Schedule Donation</h1>
        <p className="text-gray-600 mb-8">Book your next life-saving blood donation appointment.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Facility Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Facility <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <select
                name="facilityId"
                value={formData.facilityId}
                onChange={handleChange}
                className="pl-10 block w-full rounded-xl border border-gray-300 py-3 text-gray-900 focus:ring-red-500 focus:border-red-500 bg-gray-50 transition-colors"
                required
              >
                <option value="">Choose a hospital or blood lab...</option>
                {facilities.map((facility) => (
                  <option key={facility._id} value={facility._id}>
                    {facility.name} - {facility.address?.city}, {facility.address?.state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  className="pl-10 block w-full rounded-xl border border-gray-300 py-3 text-gray-900 focus:ring-red-500 focus:border-red-500 bg-gray-50 transition-colors"
                  required
                />
              </div>
            </div>

            {/* Time Slot Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Time <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Clock className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  name="timeSlot"
                  value={formData.timeSlot}
                  onChange={handleChange}
                  className="pl-10 block w-full rounded-xl border border-gray-300 py-3 text-gray-900 focus:ring-red-500 focus:border-red-500 bg-gray-50 transition-colors"
                  required
                >
                  <option value="">Choose a time slot...</option>
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full md:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold shadow-md transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting && (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              )}
              {submitting ? "Scheduling..." : "Schedule Appointment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleDonation;
