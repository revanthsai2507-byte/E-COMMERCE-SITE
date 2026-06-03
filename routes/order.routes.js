/**
 * routes/order.routes.js — Order Endpoints
 * All order routes require JWT authentication.
 * POST /api/orders/create          → Create order from cart
 * GET  /api/orders/:userId         → Get user's order history
 * GET  /api/orders/single/:id      → Get single order detail
 */

const express = require('express');
const router = express.Router();
const { createOrder, getUserOrders, getOrderById } = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);

router.post('/create', createOrder);
router.get('/:userId', getUserOrders);
router.get('/single/:orderId', getOrderById);

module.exports = router;
