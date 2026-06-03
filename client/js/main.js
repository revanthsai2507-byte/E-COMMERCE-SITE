/**
 * client/js/main.js — Homepage Logic
 * Handles product listing, category filtering, search, pagination, and cart.
 */

let currentPage = 1;
let currentCategory = 'All';
let currentSort = '';
let currentSearch = '';

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  loadProducts();
  setupSearch();
  updateCartBadge();

  // User dropdown toggle
  const avatarBtn = document.getElementById('user-avatar-btn');
  const userMenu = document.getElementById('user-menu');
  if (avatarBtn) {
    avatarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userMenu.classList.toggle('open');
    });
  }
  document.addEventListener('click', () => userMenu && userMenu.classList.remove('open'));

  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      Auth.clearSession();
      Toast.success('Logged out successfully');
      setTimeout(() => location.reload(), 800);
    });
  }
});

// ─── Auth UI ──────────────────────────────────────────────────────────────────
function updateAuthUI() {
  const authSection = document.getElementById('auth-section');
  const userSection = document.getElementById('user-section');
  if (!authSection || !userSection) return;

  if (Auth.isLoggedIn()) {
    authSection.style.display = 'none';
    userSection.style.display = 'flex';
    const user = Auth.getUser();
    if (user) {
      const initials = (user.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      document.getElementById('user-initials').textContent = initials;
      document.getElementById('dropdown-name').textContent = user.name || 'User';
      document.getElementById('dropdown-email').textContent = user.email || '';
    }
  } else {
    authSection.style.display = 'flex';
    userSection.style.display = 'none';
  }
}

// ─── Load Products ────────────────────────────────────────────────────────────
async function loadProducts() {
  currentSort = document.getElementById('sort-select')?.value || '';
  const grid = document.getElementById('products-grid');
  const emptyState = document.getElementById('empty-state');

  // Show skeletons
  grid.innerHTML = Array(6).fill('<div class="product-skeleton"></div>').join('');
  emptyState.style.display = 'none';

  try {
    const params = new URLSearchParams();
    params.set('page', currentPage);
    params.set('limit', 12);
    if (currentSort) params.set('sort', currentSort);
    if (currentCategory && currentCategory !== 'All') params.set('category', currentCategory);
    if (currentSearch) params.set('search', currentSearch);

    const data = await api(`/products?${params.toString()}`);

    if (!data.products || data.products.length === 0) {
      grid.innerHTML = '';
      emptyState.style.display = 'block';
      document.getElementById('products-count').textContent = '0 products found';
      document.getElementById('pagination').innerHTML = '';
      return;
    }

    document.getElementById('products-count').textContent =
      `${data.total} product${data.total !== 1 ? 's' : ''} found`;
    document.getElementById('products-heading').textContent =
      currentCategory === 'All' ? 'All Products' : currentCategory;

    grid.innerHTML = data.products.map(renderProductCard).join('');
    renderPagination(data.pages);

    // Animate cards in
    grid.querySelectorAll('.product-card').forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      setTimeout(() => {
        card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, i * 60);
    });

  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">⚠️</div><h3>Failed to load products</h3><p>${err.message}</p></div>`;
  }
}

// ─── Render Product Card ──────────────────────────────────────────────────────
function renderProductCard(p) {
  const discount = p.originalPrice && p.originalPrice > p.price
    ? Math.round((1 - p.price / p.originalPrice) * 100)
    : null;

  const stars = renderStars(p.averageRating || 0);
  const inStock = p.stock > 0;

  return `
    <div class="product-card" onclick="viewProduct('${p._id}')">
      <div class="product-image-wrap">
        <img src="${p.image || 'https://via.placeholder.com/400x300?text=No+Image'}"
             alt="${p.name}" loading="lazy"
             onerror="this.src='https://via.placeholder.com/400x300?text=Image+Error'" />
        ${discount ? `<div class="product-badge">-${discount}%</div>` : ''}
        ${p.featured ? '<div class="product-featured-badge">⭐ Featured</div>' : ''}
        <button class="wishlist-btn" onclick="event.stopPropagation(); toggleWishlist('${p._id}')" title="Add to wishlist">♡</button>
      </div>
      <div class="product-body">
        <div class="product-category">${p.category || 'General'}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <div class="stars">${stars}</div>
          <span class="rating-count">(${p.numReviews || 0})</span>
        </div>
        <div class="product-price">
          <span class="price-current">${formatPrice(p.price)}</span>
          ${p.originalPrice && p.originalPrice > p.price
            ? `<span class="price-original">${formatPrice(p.originalPrice)}</span>
               <span class="price-discount">${discount}% off</span>`
            : ''}
        </div>
      </div>
      <div class="product-footer">
        <button class="btn-add-cart ${!inStock ? 'out-of-stock' : ''}"
                onclick="event.stopPropagation(); ${inStock ? `addToCart('${p._id}', this)` : ''}"
                ${!inStock ? 'disabled' : ''}>
          ${inStock ? '🛒 Add to Cart' : '❌ Out of Stock'}
        </button>
      </div>
    </div>
  `;
}

// ─── Add to Cart ──────────────────────────────────────────────────────────────
async function addToCart(productId, btn) {
  if (!Auth.isLoggedIn()) {
    Toast.warning('Please login to add items to cart');
    setTimeout(() => window.location.href = '/login.html', 1200);
    return;
  }

  const user = Auth.getUser();
  const original = btn.innerHTML;
  btn.innerHTML = '<div class="spinner" style="width:18px;height:18px;border-width:2px"></div>';
  btn.disabled = true;

  try {
    await api('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ userId: user.id, productId, quantity: 1 }),
    });
    btn.innerHTML = '✓ Added!';
    btn.style.background = 'linear-gradient(135deg, #43e97b, #38f9d7)';
    Toast.success('Added to cart!');
    updateCartBadge();
    setTimeout(() => {
      btn.innerHTML = original;
      btn.style.background = '';
      btn.disabled = false;
    }, 2000);
  } catch (err) {
    btn.innerHTML = original;
    btn.disabled = false;
    Toast.error(err.message || 'Failed to add to cart');
  }
}

// ─── View Product ─────────────────────────────────────────────────────────────
function viewProduct(id) {
  window.location.href = `/product.html?id=${id}`;
}

// ─── Wishlist ─────────────────────────────────────────────────────────────────
function toggleWishlist(id) {
  if (!Auth.isLoggedIn()) {
    Toast.warning('Please login to save items');
    return;
  }
  Toast.success('Added to wishlist ♥');
}

// ─── Filter by Category ───────────────────────────────────────────────────────
function filterByCategory(category) {
  currentCategory = category;
  currentPage = 1;

  // Update active button
  document.querySelectorAll('.category-card').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === category);
  });

  document.getElementById('products-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  loadProducts();
}

// ─── Search ───────────────────────────────────────────────────────────────────
function setupSearch() {
  const input = document.getElementById('search-input');
  const btn = document.getElementById('search-btn');
  let debounceTimer;

  const doSearch = () => {
    currentSearch = input.value.trim();
    currentPage = 1;
    loadProducts();
  };

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(doSearch, 500);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { clearTimeout(debounceTimer); doSearch(); }
  });

  btn.addEventListener('click', () => { clearTimeout(debounceTimer); doSearch(); });
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function renderPagination(totalPages) {
  const container = document.getElementById('pagination');
  if (totalPages <= 1) { container.innerHTML = ''; return; }

  let html = '';
  if (currentPage > 1) html += `<button class="page-btn" onclick="goToPage(${currentPage - 1})">‹</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
  }
  if (currentPage < totalPages) html += `<button class="page-btn" onclick="goToPage(${currentPage + 1})">›</button>`;
  container.innerHTML = html;
}

function goToPage(page) {
  currentPage = page;
  loadProducts();
  document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' });
}
