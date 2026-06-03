/**
 * models/Order.js — Order Schema
 * ================================
 * Tracks every placed order with full item snapshots.
 * We snapshot product name/price at order time to prevent
 * historical records changing if the product is later edited.
 */

const mongoose = require('mongoose');

// Each line item in the order — snapshot of product at purchase time
const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: { type: String, required: true },   // Snapshot: product name at purchase
  image: { type: String, required: true },  // Snapshot: product image at purchase
  price: { type: Number, required: true },  // Snapshot: price at purchase
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    orderNumber: {
      type: String,
      unique: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: 'Order must have at least one item',
      },
    },
    shippingAddress: {
      fullName:  { type: String, required: true },
      street:    { type: String, required: true },
      city:      { type: String, required: true },
      state:     { type: String, required: true },
      zip:       { type: String, required: true },
      country:   { type: String, default: 'India' },
      phone:     { type: String, required: true },
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'Card', 'UPI', 'NetBanking'],
      default: 'COD',
    },
    paymentResult: {
      id: String,
      status: String,
      updateTime: String,
    },
    itemsTotal:   { type: Number, required: true },  // Sum of (price × qty)
    shippingCost: { type: Number, default: 0 },
    taxAmount:    { type: Number, default: 0 },
    totalAmount:  { type: Number, required: true },  // Final payable amount

    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
    notes: { type: String, maxlength: 300 },
  },
  {
    timestamps: true,
  }
);

// ─── Pre-save: Generate readable order number ─────────────────────────────────
// Format: CA-YYYYMMDD-XXXXX (e.g. CA-20240513-00001)
orderSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('Order').countDocuments();
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    this.orderNumber = `CA-${dateStr}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
