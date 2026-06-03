/**
 * client/js/auth.js — Authentication helpers
 * Manages JWT token storage and user session state.
 */

const Auth = {
  getToken: () => localStorage.getItem('token'),
  getUser: () => {
    try { return JSON.parse(localStorage.getItem('user')); }
    catch { return null; }
  },
  isLoggedIn: () => !!localStorage.getItem('token'),
  setSession: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clearSession: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
