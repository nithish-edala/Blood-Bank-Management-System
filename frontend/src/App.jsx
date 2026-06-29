import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import LandingPage from "./pages/Landing";
import FacilityForm from "./pages/auth/FacultyRegister";
import DonorRegister from "./pages/auth/DonorRegister";
import DonorDashboard from "./pages/donor/DonorDashboard";
import ScheduleDonation from "./pages/donor/ScheduleDonation";
import Certificate from "./pages/donor/Certificate";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/layouts/DashboardLayout";
import DonorProfile from "./pages/donor/DonorProfile";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminFacilities from "./pages/admin/AdminFacilities";
import HospitalDashboard from "./pages/hospital/HospitalDashboard";
import FacilityAppointments from "./pages/hospital/FacilityAppointments";
import BloodCamps from "./pages/bloodlab/BloodCamps";
import BloodlabDashboard from "./pages/bloodlab/BloodlabDashboard";
import BloodStock from "./pages/bloodlab/BloodStock";
import LabProfile from "./pages/bloodlab/LabProfile";
import GetAllFacilities from "./pages/admin/GetAllFacilities";
import GetAllDonors from "./pages/admin/GetAllDonors";
import AdminDonationHistory from "./pages/admin/AdminDonationHistory";
import AdminBloodCamps from "./pages/admin/AdminBloodCamps";
import DonorCampsList from "./pages/donor/DonorCampsList";
import LabManageRequests from "./pages/bloodlab/LabManageRequests";
import HospitalRequestBlood from "./pages/hospital/HospitalRequestBlood";
import HospitalRequestHistory from "./pages/hospital/HospitalRequestHistory";
import HospitalBloodStock from "./pages/hospital/HospitalBloodStock";
import BloodLabDonor from "./pages/bloodlab/BloodLabDonor";
import DonorDirectory from "./pages/hospital/DonorDirectory";
import About from "./components/about/About";
import Contact from "./components/contact/Contact";
import DonorDonationHistory from "./pages/donor/DonorDonationHistory";

function App() {
  return (
    <Routes>
      {/* ── Public Routes ────────────────────────────────────── */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/register/donor" element={<DonorRegister />} />
      <Route path="/register/facility" element={<FacilityForm />} />
      <Route path="/login" element={<Login />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />

      {/* ── Donor Routes ─────────────────────────────────────── */}
      <Route
        path="/donor"
        element={
          <ProtectedRoute allowedRoles={["donor"]}>
            <DashboardLayout userRole="donor" />
          </ProtectedRoute>
        }
      >
        <Route index element={<DonorDashboard />} />
        <Route path="profile" element={<DonorProfile />} />
        <Route path="schedule" element={<ScheduleDonation />} />
        <Route path="certificate" element={<Certificate />} />
        <Route path="camps" element={<DonorCampsList />} />
        <Route path="history" element={<DonorDonationHistory />} />
      </Route>

      {/* ── Hospital Routes ──────────────────────────────────── */}
      <Route
        path="/hospital"
        element={
          <ProtectedRoute allowedRoles={["hospital"]}>
            <DashboardLayout userRole="hospital" />
          </ProtectedRoute>
        }
      >
        <Route index element={<HospitalDashboard />} />
        <Route path="blood-request-create" element={<HospitalRequestBlood />} />
        <Route path="blood-request-history" element={<HospitalRequestHistory />} />
        <Route path="inventory" element={<HospitalBloodStock />} />
        <Route path="donors" element={<DonorDirectory />} />
        <Route path="appointments" element={<FacilityAppointments />} />
      </Route>

      {/* ── Blood Lab Routes ─────────────────────────────────── */}
      <Route
        path="/lab"
        element={
          <ProtectedRoute allowedRoles={["blood-lab"]}>
            <DashboardLayout userRole="blood-lab" />
          </ProtectedRoute>
        }
      >
        <Route index element={<BloodlabDashboard />} />
        <Route path="inventory" element={<BloodStock />} />
        <Route path="camps" element={<BloodCamps />} />
        <Route path="profile" element={<LabProfile />} />
        <Route path="requests" element={<LabManageRequests />} />
        <Route path="donor" element={<BloodLabDonor />} />
        <Route path="appointments" element={<FacilityAppointments />} />
      </Route>

      {/* ── Admin Routes ─────────────────────────────────────── */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
            <DashboardLayout userRole="admin" />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="verification" element={<AdminFacilities />} />
        <Route path="donors" element={<GetAllDonors />} />
        <Route path="facilities" element={<GetAllFacilities />} />
        <Route path="donations" element={<AdminDonationHistory />} />
        <Route path="camps" element={<AdminBloodCamps />} />
      </Route>
    </Routes>
  );
}

export default App;
