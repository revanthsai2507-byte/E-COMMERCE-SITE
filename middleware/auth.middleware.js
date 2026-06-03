/**
 * middleware/auth.middleware.js — JWT Authentication Guard
 * ==========================================================
 * Two exported middlewares:
 *   protect    → Verifies JWT token, attaches req.user
 *   adminOnly  → Must be chained AFTER protect; blocks non-admins
 *
 * Usage in routes:
 *   router.get('/secret', protect, myController)
 *   router.delete('/product/:id', protect, adminOnly, deleteProduct)
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ─── protect ─────────────────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    // 1. Extract token from Authorization header: "Bearer <token>"
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify signature and expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Fetch user — ensures account still exists (not deleted after token issued)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token valid but user no longer exists.',
      });
    }

    // 4. Attach user to request object for downstream controllers
    req.user = user;
    next();
  } catch (error) {
    // Handle specific JWT errors with descriptive messages
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token has expired. Please log in again.' });
    }
    next(error);
  }
};

// ─── adminOnly ────────────────────────────────────────────────────────────────
// Must be used AFTER protect since it reads req.user set by protect
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access forbidden. Admin privileges required.',
  });
};

module.exports = { protect, adminOnly };
