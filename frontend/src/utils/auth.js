// src/utils/auth.js
// ─── Auth Utility Helpers ─────────────────────────────────────────────────────

/**
 * Decode JWT payload without verifying signature (verification happens server-side).
 * Only used client-side for reading expiry and role data stored in the token.
 */
const decodeToken = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    return JSON.parse(atob(parts[1]));
  } catch {
    return null;
  }
};

/**
 * Check whether the stored JWT token is still valid (not expired).
 * @returns {boolean}
 */
export const isTokenValid = () => {
  const token = localStorage.getItem('token');
  if (!token) return false;

  const payload = decodeToken(token);
  if (!payload || !payload.exp) return false;

  // exp is in seconds, Date.now() is in ms
  return payload.exp > Date.now() / 1000;
};

/**
 * Get the stored user object (set during login).
 * @returns {{ id, email, role, name } | null}
 */
export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * Clear all auth data from localStorage and redirect to login.
 * Accepts an optional navigate function (from react-router-dom).
 * If no navigate provided, uses window.location.
 */
export const handleAuthError = (navigate) => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  if (navigate) {
    navigate('/login', { replace: true });
  } else {
    window.location.href = '/login';
  }
};

/**
 * Log the current user out cleanly.
 */
export const logout = (navigate) => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  if (navigate) {
    navigate('/login', { replace: true });
  } else {
    window.location.href = '/login';
  }
};
