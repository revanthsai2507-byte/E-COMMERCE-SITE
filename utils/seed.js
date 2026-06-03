/**
 * utils/seed.js — Seed demo products and admin user
 * Run with: npm run seed
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Product = require('../models/Product');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;

const demoProducts = [

  // ── ELECTRONICS (6) ──────────────────────────────────────────
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    description: 'Industry-leading noise canceling with Auto NC Optimizer. 30-hour battery life, multipoint connection, and crystal-clear hands-free calling.',
    price: 24999, originalPrice: 32999,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    category: 'Electronics', brand: 'Sony', stock: 50, featured: true,
    tags: ['headphones', 'wireless', 'noise-canceling'],
    averageRating: 4.8, numReviews: 124,
  },
  {
    name: 'Apple iPhone 15 Pro',
    description: 'Titanium design, A17 Pro chip, 48MP main camera with 5x optical zoom, and USB-C.',
    price: 134900, originalPrice: 149900,
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600',
    category: 'Electronics', brand: 'Apple', stock: 30, featured: true,
    tags: ['iphone', 'smartphone', 'apple'],
    averageRating: 4.9, numReviews: 210,
  },
  {
    name: 'Samsung 4K QLED Smart TV 55"',
    description: 'Quantum Dot technology delivers 100% Color Volume. 144Hz refresh rate. AI-powered picture and sound.',
    price: 79999, originalPrice: 99999,
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=600',
    category: 'Electronics', brand: 'Samsung', stock: 20, featured: true,
    tags: ['tv', 'smart-tv', '4k', 'qled'],
    averageRating: 4.7, numReviews: 67,
  },
  {
    name: 'Dell XPS 15 Laptop',
    description: '15.6" OLED 3.5K display, Intel Core i7-13700H, NVIDIA RTX 4060, 32GB RAM, 1TB SSD.',
    price: 189999, originalPrice: 219999,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
    category: 'Electronics', brand: 'Dell', stock: 15,
    tags: ['laptop', 'dell', 'xps'],
    averageRating: 4.7, numReviews: 42,
  },
  {
    name: 'Apple iPad Pro 12.9"',
    description: 'M2 chip, Liquid Retina XDR display, Wi-Fi 6E, and support for Apple Pencil and Magic Keyboard.',
    price: 112900, originalPrice: 129900,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600',
    category: 'Electronics', brand: 'Apple', stock: 25, featured: true,
    tags: ['ipad', 'tablet', 'apple'],
    averageRating: 4.8, numReviews: 98,
  },
  {
    name: 'Canon EOS R50 Mirrorless Camera',
    description: '24.2MP APS-C sensor, 4K video, dual pixel autofocus, perfect for creators and beginners alike.',
    price: 74999, originalPrice: 89999,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600',
    category: 'Electronics', brand: 'Canon', stock: 18,
    tags: ['camera', 'mirrorless', 'photography'],
    averageRating: 4.6, numReviews: 55,
  },
  {
    name: 'JBL Flip 6 Bluetooth Speaker',
    description: 'Powerful sound with bold bass. IP67 waterproof and dustproof. 12 hours of playtime.',
    price: 9999, originalPrice: 13999,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600',
    category: 'Electronics', brand: 'JBL', stock: 80,
    tags: ['speaker', 'bluetooth', 'waterproof'],
    averageRating: 4.5, numReviews: 183,
  },

  // ── CLOTHING (6) ─────────────────────────────────────────────
  {
    name: 'Nike Air Max 270',
    description: 'Inspired by two icons of Air. Unbelievable comfort meets bold style.',
    price: 10995, originalPrice: 14995,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    category: 'Clothing', brand: 'Nike', stock: 75, featured: true,
    tags: ['shoes', 'sneakers', 'nike'],
    averageRating: 4.6, numReviews: 88,
  },
  {
    name: "Levi's 511 Slim Fit Jeans",
    description: "Sits below waist with a slim fit through the thigh. Flexible denim for all-day comfort.",
    price: 2999, originalPrice: 4499,
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600',
    category: 'Clothing', brand: "Levi's", stock: 150,
    tags: ['jeans', 'denim', 'levis'],
    averageRating: 4.4, numReviews: 203,
  },
  {
    name: 'Puma Men\'s Hoodie',
    description: 'Soft fleece interior with kangaroo pocket. Relaxed fit for everyday wear.',
    price: 2499, originalPrice: 3999,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600',
    category: 'Clothing', brand: 'Puma', stock: 120,
    tags: ['hoodie', 'sweatshirt', 'puma'],
    averageRating: 4.3, numReviews: 74,
  },
  {
    name: 'Zara Floral Midi Dress',
    description: 'Elegant floral print midi dress with V-neckline. Perfect for both casual and semi-formal occasions.',
    price: 3499, originalPrice: 4999,
    image: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=600',
    category: 'Clothing', brand: 'Zara', stock: 60,
    tags: ['dress', 'women', 'floral'],
    averageRating: 4.5, numReviews: 112,
  },
  {
    name: 'H&M Classic White Shirt',
    description: 'Timeless cotton poplin shirt with a regular fit. Versatile enough for office or weekend.',
    price: 1299, originalPrice: 1999,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600',
    category: 'Clothing', brand: 'H&M', stock: 200,
    tags: ['shirt', 'formal', 'white'],
    averageRating: 4.2, numReviews: 145,
  },
  {
    name: 'Allen Solly Chino Trousers',
    description: 'Smart casual chinos in stretch cotton blend. Slim fit with a flat front for a polished look.',
    price: 1999, originalPrice: 2999,
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600',
    category: 'Clothing', brand: 'Allen Solly', stock: 90,
    tags: ['trousers', 'chinos', 'formal'],
    averageRating: 4.3, numReviews: 67,
  },

  // ── BOOKS (5) ────────────────────────────────────────────────
  {
    name: 'The Pragmatic Programmer',
    description: 'Your journey to mastery. A must-read for every serious software developer.',
    price: 1299, originalPrice: 1799,
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',
    category: 'Books', brand: 'Addison-Wesley', stock: 100,
    tags: ['programming', 'software', 'career'],
    averageRating: 4.9, numReviews: 356,
  },
  {
    name: 'Atomic Habits',
    description: 'An easy and proven way to build good habits and break bad ones by James Clear.',
    price: 499, originalPrice: 799,
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600',
    category: 'Books', brand: 'Penguin', stock: 200, featured: true,
    tags: ['self-help', 'habits', 'productivity'],
    averageRating: 4.9, numReviews: 1204,
  },
  {
    name: 'Rich Dad Poor Dad',
    description: 'What the rich teach their kids about money that the poor and middle class do not.',
    price: 349, originalPrice: 599,
    image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600',
    category: 'Books', brand: 'Warner Books', stock: 250,
    tags: ['finance', 'money', 'investing'],
    averageRating: 4.7, numReviews: 892,
  },
  {
    name: 'The Alchemist',
    description: "Paulo Coelho's masterpiece. A magical story about following your dream.",
    price: 299, originalPrice: 499,
    image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600',
    category: 'Books', brand: 'HarperCollins', stock: 300,
    tags: ['fiction', 'novel', 'inspirational'],
    averageRating: 4.8, numReviews: 2103,
  },
  {
    name: 'Clean Code',
    description: 'A handbook of agile software craftsmanship by Robert C. Martin.',
    price: 999, originalPrice: 1499,
    image: 'https://images.unsplash.com/photo-1550399105-c4db5fb85c18?w=600',
    category: 'Books', brand: 'Prentice Hall', stock: 80,
    tags: ['programming', 'clean-code', 'software'],
    averageRating: 4.8, numReviews: 478,
  },

  // ── HOME & KITCHEN (5) ───────────────────────────────────────
  {
    name: 'InstantPot Duo 7-in-1',
    description: 'Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker & warmer.',
    price: 7999, originalPrice: 9999,
    image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600',
    category: 'Home & Kitchen', brand: 'Instant Pot', stock: 45,
    tags: ['kitchen', 'cooking', 'pressure-cooker'],
    averageRating: 4.7, numReviews: 512,
  },
  {
    name: 'Philips Air Fryer HD9200',
    description: 'Rapid Air technology for up to 90% less fat. 4.1L capacity, easy clean basket.',
    price: 8499, originalPrice: 10999,
    image: 'https://images.unsplash.com/photo-1648806526003-3b1f3cbfc98a?w=600',
    category: 'Home & Kitchen', brand: 'Philips', stock: 55, featured: true,
    tags: ['air-fryer', 'cooking', 'healthy'],
    averageRating: 4.6, numReviews: 348,
  },
  {
    name: 'IKEA KALLAX Shelf Unit',
    description: 'Versatile shelving unit that can be used as room divider or bookcase. Easy to assemble.',
    price: 5999, originalPrice: 7999,
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600',
    category: 'Home & Kitchen', brand: 'IKEA', stock: 30,
    tags: ['furniture', 'shelf', 'storage'],
    averageRating: 4.4, numReviews: 210,
  },
  {
    name: 'Dyson V12 Detect Slim Vacuum',
    description: 'Laser technology reveals hidden dust. Powerful suction in a lightweight design.',
    price: 49999, originalPrice: 62999,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
    category: 'Home & Kitchen', brand: 'Dyson', stock: 12, featured: true,
    tags: ['vacuum', 'dyson', 'cleaning'],
    averageRating: 4.8, numReviews: 134,
  },
  {
    name: 'Pigeon Non-Stick Cookware Set',
    description: '5-piece non-stick cookware set. PFOA-free coating, induction compatible, dishwasher safe.',
    price: 2499, originalPrice: 3999,
    image: 'https://images.unsplash.com/photo-1584990347449-39ce6dc74f92?w=600',
    category: 'Home & Kitchen', brand: 'Pigeon', stock: 100,
    tags: ['cookware', 'non-stick', 'kitchen'],
    averageRating: 4.3, numReviews: 287,
  },

  // ── SPORTS (5) ───────────────────────────────────────────────
  {
    name: 'Yoga Mat Premium Anti-Slip',
    description: 'Eco-friendly TPE material, 6mm thick for joint support. Non-slip on both sides.',
    price: 1499, originalPrice: 2499,
    image: 'https://images.unsplash.com/photo-1601925228099-e1a1b2eed2ef?w=600',
    category: 'Sports', brand: 'FitPro', stock: 200,
    tags: ['yoga', 'fitness', 'exercise'],
    averageRating: 4.5, numReviews: 91,
  },
  {
    name: 'Adidas Ultraboost 22 Running Shoes',
    description: 'Responsive Boost midsole returns energy with every stride. Continental rubber outsole.',
    price: 13999, originalPrice: 17999,
    image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600',
    category: 'Sports', brand: 'Adidas', stock: 60,
    tags: ['running', 'shoes', 'adidas'],
    averageRating: 4.5, numReviews: 156,
  },
  {
    name: 'Nivia Pro Cricket Bat',
    description: 'English willow grade 3, short handle, full size. Ideal for professional and club players.',
    price: 3999, originalPrice: 5999,
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600',
    category: 'Sports', brand: 'Nivia', stock: 40,
    tags: ['cricket', 'bat', 'outdoor'],
    averageRating: 4.4, numReviews: 63,
  },
  {
    name: 'Decathlon Resistance Band Set',
    description: 'Set of 5 bands with varying resistance levels. Perfect for home workouts and rehabilitation.',
    price: 999, originalPrice: 1499,
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600',
    category: 'Sports', brand: 'Decathlon', stock: 300,
    tags: ['resistance-band', 'gym', 'workout'],
    averageRating: 4.6, numReviews: 402,
  },
  {
    name: 'Spalding NBA Basketball',
    description: 'Official NBA game ball. Full-grain Horween leather, butyl rubber bladder for consistent bounce.',
    price: 4999, originalPrice: 6999,
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600',
    category: 'Sports', brand: 'Spalding', stock: 50,
    tags: ['basketball', 'nba', 'outdoor'],
    averageRating: 4.7, numReviews: 88,
  },

  // ── BEAUTY (5) ───────────────────────────────────────────────
  {
    name: 'Neutrogena Hydro Boost Gel Cream',
    description: 'Lightweight water-gel moisturizer with hyaluronic acid. Absorbs instantly.',
    price: 899, originalPrice: 1199,
    image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600',
    category: 'Beauty', brand: 'Neutrogena', stock: 300,
    tags: ['skincare', 'moisturizer', 'beauty'],
    averageRating: 4.6, numReviews: 445,
  },
  {
    name: "L'Oreal Paris Revitalift Serum",
    description: '1.5% pure hyaluronic acid serum. Plumps skin and reduces the appearance of wrinkles.',
    price: 699, originalPrice: 999,
    image: 'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=600',
    category: 'Beauty', brand: "L'Oreal", stock: 250, featured: true,
    tags: ['serum', 'anti-aging', 'skincare'],
    averageRating: 4.5, numReviews: 320,
  },
  {
    name: 'Maybelline Fit Me Foundation',
    description: 'Lightweight, natural coverage foundation. Available in 40 shades to match every skin tone.',
    price: 449, originalPrice: 649,
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600',
    category: 'Beauty', brand: 'Maybelline', stock: 400,
    tags: ['foundation', 'makeup', 'face'],
    averageRating: 4.4, numReviews: 687,
  },
  {
    name: 'Dyson Airwrap Hair Styler',
    description: 'Styles and dries simultaneously using the Coanda effect. No extreme heat damage.',
    price: 44900, originalPrice: 54900,
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600',
    category: 'Beauty', brand: 'Dyson', stock: 20, featured: true,
    tags: ['hair', 'styler', 'dyson'],
    averageRating: 4.8, numReviews: 198,
  },
  {
    name: 'Himalaya Purifying Neem Face Wash',
    description: 'Gentle daily face wash with neem and turmeric. Removes impurities without drying.',
    price: 149, originalPrice: 199,
    image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=600',
    category: 'Beauty', brand: 'Himalaya', stock: 500,
    tags: ['facewash', 'neem', 'skincare'],
    averageRating: 4.3, numReviews: 1102,
  },

  // ── TOYS (5) ─────────────────────────────────────────────────
  {
    name: 'LEGO Technic Bugatti Chiron',
    description: '3,599-piece replica of the iconic Bugatti Chiron. Moving pistons and working spoiler.',
    price: 15999, originalPrice: 19999,
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600',
    category: 'Toys', brand: 'LEGO', stock: 25, featured: true,
    tags: ['lego', 'technic', 'bugatti'],
    averageRating: 4.9, numReviews: 78,
  },
  {
    name: 'Monopoly Classic Board Game',
    description: 'The classic property trading game for the whole family. Includes new speed die for faster play.',
    price: 1299, originalPrice: 1799,
    image: 'https://images.unsplash.com/photo-1611032100981-8e7fb3c7ef16?w=600',
    category: 'Toys', brand: 'Hasbro', stock: 150,
    tags: ['board-game', 'family', 'strategy'],
    averageRating: 4.6, numReviews: 534,
  },
  {
    name: 'Hot Wheels 20-Car Gift Pack',
    description: '20 die-cast 1:64 scale vehicles. Great variety of cars, trucks, and race cars.',
    price: 999, originalPrice: 1499,
    image: 'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?w=600',
    category: 'Toys', brand: 'Hot Wheels', stock: 200,
    tags: ['cars', 'diecast', 'kids'],
    averageRating: 4.7, numReviews: 412,
  },
  {
    name: 'Play-Doh Ultimate Color Collection',
    description: '65-pack of non-toxic, vibrant modeling compound. Hours of creative fun for kids.',
    price: 799, originalPrice: 1199,
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600',
    category: 'Toys', brand: 'Play-Doh', stock: 300,
    tags: ['playdoh', 'art', 'kids'],
    averageRating: 4.5, numReviews: 289,
  },
  {
    name: 'Funskool Jenga Classic',
    description: '54 precision-crafted wooden blocks. Stack them, pull them, and try not to let it fall!',
    price: 649, originalPrice: 999,
    image: 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=600',
    category: 'Toys', brand: 'Funskool', stock: 180,
    tags: ['jenga', 'family', 'party-game'],
    averageRating: 4.6, numReviews: 167,
  },
];

async function seed() {
  try {
    console.log('🔗 Connecting to MongoDB…');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected!');

    // Seed products
    await Product.deleteMany({});
    const products = await Product.insertMany(demoProducts);
    console.log(`✅ Seeded ${products.length} products`);

    // Create admin user if not exists
    const existingAdmin = await User.findOne({ email: 'admin@shopalpha.com' });
    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      await User.create({
        name: 'Admin User',
        email: 'admin@shopalpha.com',
        password: hashedPassword,
        role: 'admin',
      });
      console.log('✅ Admin user created: admin@shopalpha.com / admin123');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    console.log('\n🎉 Seed complete! Open http://localhost:5000\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
