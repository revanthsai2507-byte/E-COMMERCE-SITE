/**
 * models/User.js — User Schema
 * ==============================
 * Stores registered user accounts.
 * Password is hashed with bcryptjs before saving (pre-save hook).
 * comparePassword() is an instance method used in login.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,              // Enforces unique email at DB level
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],   // Only two valid roles
      default: 'user',
    },
    avatar: {
      type: String,
      default: '',               // Optional profile image URL
    },
    address: {
      street: String,
      city: String,
      state: String,
      zip: String,
      country: { type: String, default: 'India' },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// ─── Pre-save Hook: Hash password before storing ──────────────────────────────
// Only hashes if the password field was modified (avoids double-hashing)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12); // 12 rounds = good security/perf balance
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Instance Method: Compare plain text password with stored hash ────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ─── Virtual: Exclude password from JSON responses ───────────────────────────
userSchema.set('toJSON', {
  transform: function (doc, ret) {
    delete ret.password; // Never expose password hash in API responses
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
