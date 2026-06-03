/**
 * routes/product.routes.js — Product Endpoints
 * GET  /api/products         → All products (public)
 * GET  /api/products/:id     → Single product (public)
 * POST /api/products         → Create product (admin only)
 * POST /api/products/seed    → Seed demo data (admin only)
 */

const express = require('express');
const router = express.Router();
const { getAllProducts, getProductById, createProduct, seedProducts } = require('../controllers/product.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

// Public routes
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Admin-only routes
router.post('/', protect, adminOnly, createProduct);
router.post('/seed', protect, adminOnly, seedProducts);

module.exports = router;
