// src/components/ProtectedRoute.jsx
// ─── Role-Aware Protected Route ───────────────────────────────────────────────
// Redirects unauthenticated users to /login.
// Optionally enforces role: redirects wrong-role users to their own dashboard.
//
// Usage:
//   <ProtectedRoute allowedRoles={["donor"]}>...</ProtectedRoute>
//   <ProtectedRoute>...</ProtectedRoute>  ← any authenticated user

import { Navigate } from 'react-router-dom';
import { isTokenValid } from '../utils/auth';

// Map role → their home dashboard
const roleDashboard = {
  donor: '/donor',
  hospital: '/hospital',
  'blood-lab': '/lab',
  admin: '/admin',
  superadmin: '/admin',
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  // Check token validity first
  if (!isTokenValid()) {
    return <Navigate to="/login" replace />;
  }

  // If role restriction is specified, verify user's role
  if (allowedRoles && allowedRoles.length > 0) {
    try {
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      const userRole = user?.role;

      if (!userRole) {
        // No role info — clear and redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
      }

      if (!allowedRoles.includes(userRole)) {
        // User is authenticated but accessing wrong role's dashboard
        // Redirect them to their own dashboard
        const ownDashboard = roleDashboard[userRole] || '/';
        return <Navigate to={ownDashboard} replace />;
      }
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
