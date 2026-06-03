/**
 * server.js — Express Application Entry Point
 * =============================================
 * Responsibilities:
 *  - Load environment variables
 *  - Connect to MongoDB via Mongoose
 *  - Mount all API route modules
 *  - Serve static frontend files from /client
 *  - Centralized error handling
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: '*', // In production, restrict to your domain
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());          // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ─── Static Files (Frontend) ──────────────────────────────────────────────────
// Serve all HTML, CSS, JS files from the /client folder
app.use(express.static(path.join(__dirname, 'client')));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/cart',     require('./routes/cart.routes'));
app.use('/api/orders',   require('./routes/order.routes'));

// ─── Health Check Endpoint ────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'CodeAlpha EcommerceStore API is running',
    timestamp: new Date().toISOString(),
  });
});

// ─── Catch-all: 404 for unknown API routes ───────────────────────────────────
// Static HTML files are served directly by express.static above.
// Only unknown /api/* paths fall through here.
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ success: false, message: 'API route not found' });
  } else {
    // For unknown non-API paths, redirect to home
    res.redirect('/');
  }
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Catches any error passed via next(err) in controllers
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ─── MongoDB Connection + Server Start ───────────────────────────────────────
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected Successfully');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Failed:', err.message);
    process.exit(1); // Exit process on DB failure — no point running without DB
  });

module.exports = app;
