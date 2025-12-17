# Nxt Trendz - Enterprise E-Commerce Platform

![Status](https://img.shields.io/badge/status-Production--Ready-success)
![Stack](https://img.shields.io/badge/stack-MERN-blue)

A complete, scalable, and secure E-commerce solution featuring real-time tracking, AI recommendations, and a robust seller dashboard.

## 🌟 Key Features
- **🛒 Full Shopping Lifecycle**: Cart, Checkout, Payments, Orders.
- **🔍 Intelligent Search**: Finds products by context (brand, description).
- **⚡ Real-Time**: Order status updates push instantly to the user (WebSockets).
- **🛡️ Secure**: Enterprise-grade security with Helmet, RateLimiting, and HttpOnly Cookies.
- **📱 Responsive**: Works perfectly on Desktop, Tablet, and Mobile.
- **👨‍💼 Seller Portal**: Dashboard for inventory and revenue management.

## 🛠️ Technology Stack
- **Frontend**: React.js, Context API, CSS Modules.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (with Indexing).
- **Real-Time**: Socket.io.
- **Auth**: JWT (HttpOnly Cookies) + BCrypt.

## 📂 Project Structure
```
/
├── server/                 # Backend Node App
│   ├── config/             # DB & Env Config
│   ├── controllers/        # Business Logic
│   ├── models/             # Database Schemas
│   ├── routes/             # API Endpoints
│   └── server.js           # Entry Point
├── src/                    # Frontend React App
│   ├── components/         # UI Components
│   ├── context/            # Global State
│   └── App.js              # Routing
└── ...
```

## 🚀 Getting Started

### 1. Installation
```bash
# Clone the repository
git clone <repo-url>

# Install Backend Dependencies
cd server
npm install

# Install Frontend Dependencies
cd ..
npm install
```

## 🔒 Security & Quality
- **Validation**: Server-side request validation using **Zod**.
- **Protection**: Rate Limiting, Helmet Headers, and HttpOnly Cookies.
- **Code Style**: Enforced via **ESLint** and **Prettier**.
  - Run `npm run lint` to check code quality.
  - Run `npm run format` to auto-fix styling.


### 2. Configuration
Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/nxt_trendz
JWT_SECRET=production_secret_key_123
```

### 3. Running the App
**Start Backend:**
```bash
cd server
npm run dev
```

**Start Frontend:**
```bash
# Open a new terminal
npm start
```