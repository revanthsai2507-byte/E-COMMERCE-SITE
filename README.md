# 🛒 CodeAlpha EcommerceStore

A full-stack e-commerce web application built with **Node.js**, **Express**, **MongoDB**, and **Vanilla JavaScript** — developed as part of the CodeAlpha Internship Program.

---

## 🚀 Features

- 🔐 **JWT Authentication** — Register, Login, Protected routes
- 🛍️ **Product Catalog** — Browse, filter, and view product details
- 🛒 **Shopping Cart** — Add, update quantity, and remove items
- 📦 **Order Management** — Place orders and view order history
- 🔑 **Admin Panel** — Create products and seed demo data (admin role)
- 🌐 **RESTful API** — Clean, modular API with Express
- 📁 **Static Frontend** — Served directly from `/client` folder

---

## 🧰 Tech Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| **Backend**  | Node.js, Express.js               |
| **Database** | MongoDB, Mongoose ODM             |
| **Auth**     | JWT (jsonwebtoken), bcryptjs      |
| **Frontend** | HTML, CSS, Vanilla JavaScript     |
| **Config**   | dotenv                            |
| **Dev Tool** | nodemon                           |

---

## 📁 Project Structure

```
E COMMERCE SITE/
├── client/                  # Frontend static files (HTML, CSS, JS)
│   └── js/
│       └── config.js        # API base URL config
├── controllers/             # Business logic
│   ├── auth.controller.js
│   ├── cart.controller.js
│   ├── order.controller.js
│   └── product.controller.js
├── middleware/
│   └── auth.middleware.js   # JWT protect & adminOnly guards
├── models/                  # Mongoose schemas
│   ├── Cart.js
│   ├── Order.js
│   ├── Product.js
│   └── User.js
├── routes/                  # Express route definitions
│   ├── auth.routes.js
│   ├── cart.routes.js
│   ├── order.routes.js
│   └── product.routes.js
├── .env                     # Environment variables (never commit!)
├── .gitignore
├── package.json
└── server.js                # App entry point
```

---

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) (local) **or** a [MongoDB Atlas](https://www.mongodb.com/atlas) account (cloud)

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/codealpha-ecommercestore.git
cd "E COMMERCE SITE"
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Configure Environment Variables

Create a `.env` file in the root directory (already included — do **not** commit it):

```env
PORT=5000

# Local MongoDB
MONGO_URI=mongodb://localhost:27017/codealpha_ecommerce

# OR MongoDB Atlas (Cloud)
# MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/codealpha_ecommerce?retryWrites=true&w=majority

# JWT Config
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# Environment
NODE_ENV=development
```

> ⚠️ Replace `MONGO_URI` with your actual connection string if using Atlas.

---

### 4. Start the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

You should see:
```
✅ MongoDB Connected Successfully
🚀 Server running on http://localhost:5000
📦 Environment: development
```

---

### 5. Seed Demo Products (Optional)

```bash
npm run seed
```

This populates the database with sample product data for testing.

---

## 🔌 API Reference

### 🔐 Auth — `/api/auth`

| Method | Endpoint             | Auth Required | Description              |
|--------|----------------------|---------------|--------------------------|
| POST   | `/api/auth/register` | ❌            | Register a new user      |
| POST   | `/api/auth/login`    | ❌            | Login and receive JWT    |
| GET    | `/api/auth/me`       | ✅ JWT        | Get current user profile |

---

### 📦 Products — `/api/products`

| Method | Endpoint                  | Auth Required    | Description              |
|--------|---------------------------|------------------|--------------------------|
| GET    | `/api/products`           | ❌               | Get all products         |
| GET    | `/api/products/:id`       | ❌               | Get single product       |
| POST   | `/api/products`           | ✅ Admin only    | Create a new product     |
| POST   | `/api/products/seed`      | ✅ Admin only    | Seed demo products       |

---

### 🛒 Cart — `/api/cart`

| Method | Endpoint              | Auth Required | Description              |
|--------|-----------------------|---------------|--------------------------|
| POST   | `/api/cart/add`       | ✅ JWT        | Add item to cart         |
| GET    | `/api/cart/:userId`   | ✅ JWT        | Get user's cart          |
| PUT    | `/api/cart/update`    | ✅ JWT        | Update item quantity      |
| DELETE | `/api/cart/remove`    | ✅ JWT        | Remove specific item     |
| DELETE | `/api/cart/clear`     | ✅ JWT        | Clear entire cart        |

---

### 📋 Orders — `/api/orders`

| Method | Endpoint                       | Auth Required | Description              |
|--------|--------------------------------|---------------|--------------------------|
| POST   | `/api/orders/create`           | ✅ JWT        | Create order from cart   |
| GET    | `/api/orders/:userId`          | ✅ JWT        | Get user's order history |
| GET    | `/api/orders/single/:orderId`  | ✅ JWT        | Get single order detail  |

---

### 🏥 Health Check

```
GET /api/health
```
Returns server status and timestamp.

---

## 🛡️ Environment Variables Reference

| Variable        | Description                         | Example                          |
|-----------------|-------------------------------------|----------------------------------|
| `PORT`          | Server port                         | `5000`                           |
| `MONGO_URI`     | MongoDB connection string           | `mongodb://localhost:27017/...`  |
| `JWT_SECRET`    | Secret key for signing JWT tokens   | `your_secret_key`                |
| `JWT_EXPIRES_IN`| JWT token expiry duration           | `7d`                             |
| `NODE_ENV`      | Runtime environment                 | `development` / `production`     |

---

## 🗄️ MongoDB Setup

### Option A — Local MongoDB

1. Download & install [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Ensure the service is running:
   ```powershell
   net start MongoDB
   ```
3. Your `.env` default URI works out of the box.

### Option B — MongoDB Atlas (Free Cloud)

1. Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a **Free M0** cluster
3. Add a database user and allow network access
4. Get your connection string and paste it as `MONGO_URI` in `.env`

---

## 📜 NPM Scripts

| Script        | Command           | Description                      |
|---------------|-------------------|----------------------------------|
| `npm start`   | `node server.js`  | Start server in production mode  |
| `npm run dev` | `nodemon server.js` | Start server with auto-reload  |
| `npm run seed`| `node utils/seed.js` | Seed demo data to MongoDB    |

---

## 🔒 Security Notes

- **Never commit `.env`** to version control (it's in `.gitignore`)
- Change `JWT_SECRET` to a long random string in production
- Restrict CORS `origin: '*'` to your actual domain in production
- Use HTTPS in production deployments

---

## 🤝 Contributing

This project was built as part of the **CodeAlpha Internship Program**.  
Feel free to fork, improve, and submit pull requests!

---

## 📄 License

This project is licensed under the **MIT License**.

---

> Built with ❤️ by CodeAlpha Intern
