import React, { useState, useEffect } from "react";
import { Calendar, MapPin, Search, Activity } from "lucide-react";
import api from "../../utils/api";
import { toast } from "react-hot-toast";

const AdminBloodCamps = () => {
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCamps();
  }, []);

  const fetchCamps = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/admin/camps");
      setCamps(res.data.camps || []);
    } catch (err) {
      console.error("Error fetching camps:", err);
      toast.error("Failed to load blood camps");
    } finally {
      setLoading(false);
    }
  };

  const filteredCamps = camps.filter(
    (camp) =>
      camp.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      camp.organizer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      camp.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="text-red-600" /> Blood Camps
          </h1>
          <p className="text-gray-600">View all upcoming and completed blood donation camps</p>
        </div>
        <div className="relative w-64">
          <input
            type="text"
            placeholder="Search camp, organizer, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
          />
          <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCamps.length > 0 ? (
            filteredCamps.map((camp) => (
              <div
                key={camp._id}
                className="bg-white rounded-xl shadow border border-gray-100 hover:shadow-lg transition-all p-5"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-lg text-gray-800 leading-tight">
                    {camp.name}
                  </h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      camp.status === "Upcoming"
                        ? "bg-blue-100 text-blue-800"
                        : camp.status === "Completed"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {camp.status}
                  </span>
                </div>

                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-red-500" />
                    <span>
                      {new Date(camp.date).toLocaleDateString()} | {camp.startTime} - {camp.endTime}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span>{camp.location}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <Activity className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-700">Organizer: </span>
                    {camp.organizer?.name || "N/A"}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-12 text-center bg-white rounded-xl border">
              <p className="text-gray-500">No blood camps found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminBloodCamps;
