/**
 * routes/cart.routes.js — Cart Endpoints
 * All cart routes require JWT authentication.
 * POST   /api/cart/add      → Add item to cart
 * GET    /api/cart/:userId  → Get user's cart
 * PUT    /api/cart/update   → Update item quantity
 * DELETE /api/cart/remove   → Remove specific item
 * DELETE /api/cart/clear    → Clear entire cart
 */

const express = require('express');
const router = express.Router();
const { addToCart, getCart, updateCartItem, removeFromCart, clearCart } = require('../controllers/cart.controller');
const { protect } = require('../middleware/auth.middleware');

// All cart operations require authentication
router.use(protect);

router.post('/add', addToCart);
router.get('/:userId', getCart);
router.put('/update', updateCartItem);
router.delete('/remove', removeFromCart);
router.delete('/clear', clearCart);

module.exports = router;
