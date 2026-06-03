/**
 * client/js/config.js — Shared Configuration & Utilities
 * Centralizes API base URL and common helper functions
 * used across all frontend JS modules.
 */

const API_BASE = 'http://localhost:5000/api';

// ─── API Helper ───────────────────────────────────────────────────────────────
// Wraps fetch with auth header injection and error normalization
const api = async (endpoint, options = {}) => {
  const token = Auth.getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}`);
  }
  return data;
};

// ─── Toast Notifications ──────────────────────────────────────────────────────
const Toast = {
  show(message, type = 'success', duration = 3500) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    toast.innerHTML = `<span class="toast-icon">${icons[type] || '✓'}</span><span>${message}</span>`;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },
  success: (msg) => Toast.show(msg, 'success'),
  error: (msg) => Toast.show(msg, 'error'),
  info: (msg) => Toast.show(msg, 'info'),
  warning: (msg) => Toast.show(msg, 'warning'),
};

// ─── Loading Spinner ──────────────────────────────────────────────────────────
const Loader = {
  show(containerId, message = 'Loading...') {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div class="loader-wrap">
        <div class="spinner"></div>
        <p class="loader-text">${message}</p>
      </div>`;
  },
  hide(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const loader = el.querySelector('.loader-wrap');
    if (loader) loader.remove();
  },
};

// ─── Format Currency ──────────────────────────────────────────────────────────
const formatPrice = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

// ─── Format Date ──────────────────────────────────────────────────────────────
const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// ─── Cart Badge Update ────────────────────────────────────────────────────────
const updateCartBadge = async () => {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  if (!Auth.isLoggedIn()) { badge.textContent = '0'; badge.style.display = 'none'; return; }

  try {
    const user = Auth.getUser();
    const data = await api(`/cart/${user.id}`);
    const count = data.cart ? data.cart.items.reduce((s, i) => s + i.quantity, 0) : 0;
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  } catch {
    badge.style.display = 'none';
  }
};

// ─── Render Stars ─────────────────────────────────────────────────────────────
const renderStars = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let stars = '';
  for (let i = 0; i < 5; i++) {
    if (i < full) stars += '<span class="star filled">★</span>';
    else if (i === full && half) stars += '<span class="star half">★</span>';
    else stars += '<span class="star">☆</span>';
  }
  return stars;
};
