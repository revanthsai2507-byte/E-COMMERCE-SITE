/**
 * models/Product.js — Product Schema
 * =====================================
 * Stores all product catalog entries.
 * Includes a virtual `averageRating` computed from the ratings array.
 */

const mongoose = require('mongoose');

// Sub-schema for individual product reviews
const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      default: 0, // Used to display "was ₹X" strikethrough pricing
    },
    image: {
      type: String,
      required: [true, 'Product image URL is required'],
      default: 'https://via.placeholder.com/400x400?text=No+Image',
    },
    images: [String],           // Additional product images for gallery
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports', 'Beauty', 'Toys', 'Other'],
      trim: true,
    },
    brand: {
      type: String,
      default: 'Generic',
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    ratings: [reviewSchema],    // Array of user reviews
    numReviews: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    featured: {
      type: Boolean,
      default: false,           // Featured products appear in homepage hero
    },
    tags: [String],             // Search tags e.g. ['wireless', 'bluetooth']
  },
  {
    timestamps: true,
  }
);

// ─── Text Index for Search ────────────────────────────────────────────────────
// Enables full-text search on name, description, brand, and tags
productSchema.index({ name: 'text', description: 'text', brand: 'text', tags: 'text' });

// ─── Compound Index for Category Filtering ────────────────────────────────────
productSchema.index({ category: 1, price: 1 });

// ─── Method: Recalculate averageRating after each review added ────────────────
productSchema.methods.updateRating = function () {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
    this.numReviews = 0;
  } else {
    const total = this.ratings.reduce((sum, r) => sum + r.rating, 0);
    this.averageRating = Math.round((total / this.ratings.length) * 10) / 10;
    this.numReviews = this.ratings.length;
  }
};

module.exports = mongoose.model('Product', productSchema);
