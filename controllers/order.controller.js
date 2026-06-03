/**
 * controllers/order.controller.js — Order Management
 * =====================================================
 * Creates orders from cart, handles stock deduction,
 * clears cart post-order, and fetches user order history.
 */

const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// ─── POST /api/orders/create ──────────────────────────────────────────────────
const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'COD', notes } = req.body;
    const userId = req.user._id;

    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Shipping address is required.' });
    }

    // Fetch user's cart with populated products
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    }

    // Build order items with current prices and validate stock
    const orderItems = [];
    let itemsTotal = 0;

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return res.status(400).json({ success: false, message: 'One or more products not found.' });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price, // Use current price, not cached priceAtAdd
        quantity: item.quantity,
      });

      itemsTotal += product.price * item.quantity;
    }

    // Calculate totals
    const shippingCost = itemsTotal >= 999 ? 0 : 99; // Free shipping above ₹999
    const taxRate = 0.18; // 18% GST
    const taxAmount = Math.round(itemsTotal * taxRate);
    const totalAmount = itemsTotal + shippingCost + taxAmount;

    // Create order
    const order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      itemsTotal,
      shippingCost,
      taxAmount,
      totalAmount,
      notes,
      isPaid: paymentMethod !== 'COD', // Card/UPI assumed paid immediately
      paidAt: paymentMethod !== 'COD' ? new Date() : undefined,
    });

    // Deduct stock for each product
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear cart after successful order
    await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/orders/:userId ──────────────────────────────────────────────────
const getUserOrders = async (req, res, next) => {
  try {
    // Users can only see their own orders (req.user set by protect middleware)
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 }) // Newest first
      .select('-__v');

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/orders/single/:orderId ─────────────────────────────────────────
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Ensure user can only access their own orders
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getUserOrders, getOrderById };
