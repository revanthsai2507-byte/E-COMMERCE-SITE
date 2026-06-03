/**
 * controllers/product.controller.js — Product CRUD & Seed
 * ==========================================================
 * Handles fetching, filtering, searching, and seeding products.
 * All read operations are public; write operations require admin role.
 */

const Product = require('../models/Product');

// ─── GET /api/products ────────────────────────────────────────────────────────
// Supports: ?search=, ?category=, ?minPrice=, ?maxPrice=, ?sort=, ?page=, ?limit=
const getAllProducts = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;

    // Build the filter object dynamically
    const filter = {};

    if (search) {
      // Use MongoDB text index for full-text search
      filter.$text = { $search: search };
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Sort options
    const sortOptions = {
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      'rating': { averageRating: -1 },
      'newest': { createdAt: -1 },
    };
    const sortQuery = sortOptions[sort] || { createdAt: -1 };

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .sort(sortQuery)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      products,
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/products/:id ────────────────────────────────────────────────────
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/products ───────────────────────────────────────────────────────
// Admin only — create a new product
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    next(error);
  }
};

// ─── POST /api/products/seed ──────────────────────────────────────────────────
// Admin only — populate DB with demo products (idempotent: clears first)
const seedProducts = async (req, res, next) => {
  try {
    await Product.deleteMany({}); // Clear existing products

    const demoProducts = [
      {
        name: 'Sony WH-1000XM5 Wireless Headphones',
        description: 'Industry-leading noise canceling with Auto NC Optimizer. 30-hour battery life, multipoint connection, and crystal-clear hands-free calling. The best wireless headphones money can buy.',
        price: 24999,
        originalPrice: 32999,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
        category: 'Electronics',
        brand: 'Sony',
        stock: 50,
        featured: true,
        tags: ['headphones', 'wireless', 'noise-canceling', 'bluetooth'],
        averageRating: 4.8,
        numReviews: 124,
      },
      {
        name: 'Apple iPhone 15 Pro',
        description: 'Titanium design, A17 Pro chip, 48MP main camera with 5x optical zoom, and USB-C with USB 3 speeds. The most powerful iPhone ever made.',
        price: 134900,
        originalPrice: 149900,
        image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600',
        category: 'Electronics',
        brand: 'Apple',
        stock: 30,
        featured: true,
        tags: ['iphone', 'smartphone', 'apple', '5g'],
        averageRating: 4.9,
        numReviews: 210,
      },
      {
        name: 'Nike Air Max 270',
        description: 'Inspired by two icons of Air: the Air Max 180 and Air Max 93. Unbelievable comfort meets bold style in this everyday sneaker.',
        price: 10995,
        originalPrice: 14995,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
        category: 'Clothing',
        brand: 'Nike',
        stock: 75,
        featured: true,
        tags: ['shoes', 'sneakers', 'nike', 'running'],
        averageRating: 4.6,
        numReviews: 88,
      },
      {
        name: 'The Pragmatic Programmer',
        description: 'Your journey to mastery. A must-read for every serious software developer. Updated with new tips and insights for the modern era.',
        price: 1299,
        originalPrice: 1799,
        image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',
        category: 'Books',
        brand: 'Addison-Wesley',
        stock: 100,
        tags: ['programming', 'software', 'career', 'development'],
        averageRating: 4.9,
        numReviews: 356,
      },
      {
        name: 'Samsung 4K QLED Smart TV 55"',
        description: 'Quantum Dot technology delivers 100% Color Volume. Real Game Enhancer+ with 144Hz refresh rate. AI-powered picture and sound optimization.',
        price: 79999,
        originalPrice: 99999,
        image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=600',
        category: 'Electronics',
        brand: 'Samsung',
        stock: 20,
        featured: true,
        tags: ['tv', 'smart-tv', '4k', 'samsung', 'qled'],
        averageRating: 4.7,
        numReviews: 67,
      },
      {
        name: 'Levi\'s 511 Slim Fit Jeans',
        description: 'The go-to everyday jeans. Sits below waist with a slim fit through the thigh and leg opening. Made from flexible denim for all-day comfort.',
        price: 2999,
        originalPrice: 4499,
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600',
        category: 'Clothing',
        brand: 'Levi\'s',
        stock: 150,
        tags: ['jeans', 'denim', 'levis', 'pants'],
        averageRating: 4.4,
        numReviews: 203,
      },
      {
        name: 'InstantPot Duo 7-in-1',
        description: 'Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker & warmer. 6-quart capacity, 13 built-in smart programs.',
        price: 7999,
        originalPrice: 9999,
        image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600',
        category: 'Home & Kitchen',
        brand: 'Instant Pot',
        stock: 45,
        tags: ['kitchen', 'cooking', 'instant-pot', 'pressure-cooker'],
        averageRating: 4.7,
        numReviews: 512,
      },
      {
        name: 'Yoga Mat Premium Anti-Slip',
        description: 'Eco-friendly TPE material, 6mm thick for joint support. Non-slip surface on both sides. Includes carry strap. Perfect for yoga, pilates, and stretching.',
        price: 1499,
        originalPrice: 2499,
        image: 'https://images.unsplash.com/photo-1601925228099-e1a1b2eed2ef?w=600',
        category: 'Sports',
        brand: 'FitPro',
        stock: 200,
        tags: ['yoga', 'fitness', 'exercise', 'mat'],
        averageRating: 4.5,
        numReviews: 91,
      },
      {
        name: 'Neutrogena Hydro Boost Gel Cream',
        description: 'Lightweight water-gel moisturizer with hyaluronic acid. Absorbs instantly, leaving skin smooth and supple. Oil-free, non-comedogenic, and dermatologist tested.',
        price: 899,
        originalPrice: 1199,
        image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600',
        category: 'Beauty',
        brand: 'Neutrogena',
        stock: 300,
        tags: ['skincare', 'moisturizer', 'beauty', 'hydration'],
        averageRating: 4.6,
        numReviews: 445,
      },
      {
        name: 'LEGO Technic Bugatti Chiron',
        description: '3,599-piece replica of the iconic Bugatti Chiron. Features a W16 engine with moving pistons, a working spoiler, and authentic Bugatti styling. Ages 16+.',
        price: 15999,
        originalPrice: 19999,
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
        category: 'Toys',
        brand: 'LEGO',
        stock: 25,
        featured: true,
        tags: ['lego', 'technic', 'bugatti', 'building'],
        averageRating: 4.9,
        numReviews: 78,
      },
      {
        name: 'Dell XPS 15 Laptop',
        description: '15.6" OLED 3.5K display, Intel Core i7-13700H, NVIDIA RTX 4060, 32GB RAM, 1TB SSD. The perfect balance of performance and portability.',
        price: 189999,
        originalPrice: 219999,
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
        category: 'Electronics',
        brand: 'Dell',
        stock: 15,
        tags: ['laptop', 'dell', 'xps', 'computer'],
        averageRating: 4.7,
        numReviews: 42,
      },
      {
        name: 'Adidas Ultraboost 22 Running Shoes',
        description: 'Responsive Boost midsole returns energy with every stride. Primeknit+ upper wraps your foot in comfort. Continental rubber outsole for grip in any condition.',
        price: 13999,
        originalPrice: 17999,
        image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600',
        category: 'Sports',
        brand: 'Adidas',
        stock: 60,
        tags: ['running', 'shoes', 'adidas', 'ultraboost'],
        averageRating: 4.5,
        numReviews: 156,
      },
    ];

    const products = await Product.insertMany(demoProducts);
    res.status(201).json({
      success: true,
      message: `✅ ${products.length} demo products seeded successfully!`,
      count: products.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllProducts, getProductById, createProduct, seedProducts };
