/**
 * routes/auth.routes.js — Authentication Endpoints
 * POST /api/auth/register  → Create account
 * POST /api/auth/login     → Login + get JWT
 * GET  /api/auth/me        → Get current user (protected)
 */

const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe); // Requires valid JWT

module.exports = router;
