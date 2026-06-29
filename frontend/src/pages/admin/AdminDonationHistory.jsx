import React, { useState, useEffect } from "react";
import { Droplet, Calendar, MapPin, Search } from "lucide-react";
import api from "../../utils/api";
import { toast } from "react-hot-toast";

const AdminDonationHistory = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/admin/donations");
      setDonations(res.data.donations || []);
    } catch (err) {
      console.error("Error fetching donations:", err);
      toast.error("Failed to load donation history");
    } finally {
      setLoading(false);
    }
  };

  const filteredDonations = donations.filter(
    (donation) =>
      donation.donor?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.bloodGroup?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.facility?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Droplet className="text-red-600" /> Donation History
          </h1>
          <p className="text-gray-600">View all donation records across all facilities</p>
        </div>
        <div className="relative w-64">
          <input
            type="text"
            placeholder="Search donor, group, facility..."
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
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-700 border-b">
                <th className="p-4 font-semibold">Donor</th>
                <th className="p-4 font-semibold">Blood Group</th>
                <th className="p-4 font-semibold">Facility</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonations.length > 0 ? (
                filteredDonations.map((donation) => (
                  <tr key={donation._id} className="border-b hover:bg-gray-50">
                    <td className="p-4">
                      <div className="font-medium text-gray-800">{donation.donor?.fullName || "N/A"}</div>
                      <div className="text-sm text-gray-500">{donation.donor?.email || ""}</div>
                    </td>
                    <td className="p-4">
                      <span className="bg-red-100 text-red-800 py-1 px-3 rounded-full text-sm font-medium">
                        {donation.bloodGroup}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-gray-800">{donation.facility?.name || "N/A"}</div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {donation.facility?.city}, {donation.facility?.state}
                      </div>
                    </td>
                    <td className="p-4 text-gray-700">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(donation.date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`py-1 px-3 rounded-full text-xs font-medium ${
                          donation.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : donation.status === "Scheduled"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {donation.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">
                    No donation records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDonationHistory;
