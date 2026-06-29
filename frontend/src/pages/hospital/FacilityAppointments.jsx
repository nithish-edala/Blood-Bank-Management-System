import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import { Calendar, Clock, CheckCircle, XCircle } from "lucide-react";
import { toast } from "react-hot-toast";

const FacilityAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/facility/appointments");
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      toast.error("Failed to fetch appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/facility/appointment/${id}`, { status });
      toast.success(`Appointment marked as ${status}`);
      fetchAppointments();
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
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
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Appointments</h1>
      <p className="text-gray-600 mb-8">Manage scheduled blood donations at your facility.</p>

      {appointments.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 text-center">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">No Appointments</h2>
          <p className="text-gray-500 mt-2">There are no upcoming appointments scheduled yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map((apt) => (
            <div key={apt._id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col">
              <div className={`p-4 ${apt.status === 'Completed' ? 'bg-green-50' : apt.status === 'Cancelled' ? 'bg-red-50' : 'bg-blue-50'} border-b border-gray-100`}>
                <div className="flex justify-between items-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    apt.status === 'Completed' ? 'bg-green-100 text-green-700' :
                    apt.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {apt.status}
                  </span>
                  <span className="font-bold text-red-600 bg-red-100 px-2 py-1 rounded">
                    {apt.bloodGroup || (apt.donor?.bloodGroup)}
                  </span>
                </div>
              </div>
              
              <div className="p-5 flex-1 space-y-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-800">{apt.donor?.fullName || "Unknown Donor"}</h3>
                  <p className="text-sm text-gray-500">{apt.donor?.email}</p>
                  <p className="text-sm text-gray-500">{apt.donor?.phone}</p>
                </div>
                
                <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">
                      {new Date(apt.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">{apt.timeSlot}</span>
                  </div>
                </div>
              </div>

              {apt.status === "Scheduled" && (
                <div className="p-4 bg-gray-50 grid grid-cols-2 gap-3 border-t border-gray-100">
                  <button 
                    onClick={() => handleUpdateStatus(apt._id, "Completed")}
                    className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" /> Complete
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(apt._id, "Cancelled")}
                    className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <XCircle className="w-4 h-4" /> Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FacilityAppointments;
