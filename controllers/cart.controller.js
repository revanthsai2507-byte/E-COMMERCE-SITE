/**
 * controllers/cart.controller.js — Shopping Cart Logic
 * =======================================================
 * Uses upsert pattern: one cart document per user.
 * All operations populate product details for the frontend.
 */

const Cart = require('../models/Cart');
const Product = require('../models/Product');

// ─── Helper: Populate cart and return clean response ─────────────────────────
const getPopulatedCart = async (userId) => {
  return Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name price image stock category brand',
  });
};

// ─── POST /api/cart/add ───────────────────────────────────────────────────────
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user._id;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required.' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} units available.` });
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [{ product: productId, quantity, priceAtAdd: product.price }],
      });
    } else {
      const existingItemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (existingItemIndex > -1) {
        const newQty = cart.items[existingItemIndex].quantity + quantity;
        if (newQty > product.stock) {
          return res.status(400).json({ success: false, message: `Only ${product.stock} units available.` });
        }
        cart.items[existingItemIndex].quantity = newQty;
      } else {
        cart.items.push({ product: productId, quantity, priceAtAdd: product.price });
      }
      await cart.save();
    }

    const populatedCart = await getPopulatedCart(userId);
    res.json({ success: true, message: 'Item added to cart!', cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/cart/:userId ────────────────────────────────────────────────────
const getCart = async (req, res, next) => {
  try {
    const cart = await getPopulatedCart(req.user._id);
    if (!cart || cart.items.length === 0) {
      return res.json({ success: true, cart: null, message: 'Cart is empty.' });
    }
    res.json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/cart/update ─────────────────────────────────────────────────────
const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({ success: false, message: 'Product ID and quantity are required.' });
    }

    if (quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    if (quantity > product.stock) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} units in stock.` });
    }

    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id, 'items.product': productId },
      { $set: { 'items.$.quantity': quantity } },
      { new: true }
    ).populate({ path: 'items.product', select: 'name price image stock' });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart or item not found.' });
    }

    res.json({ success: true, message: 'Cart updated.', cart });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/cart/remove ──────────────────────────────────────────────────
const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required.' });
    }

    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { items: { product: productId } } },
      { new: true }
    ).populate({ path: 'items.product', select: 'name price image stock' });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found.' });
    }

    res.json({ success: true, message: 'Item removed from cart.', cart });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/cart/clear ───────────────────────────────────────────────────
const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { addToCart, getCart, updateCartItem, removeFromCart, clearCart };
