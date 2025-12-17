# Document 1: Comprehensive Changes Log

## 1. Project Evolution Overview
This project started as a frontend-only React application consuming external mock APIs. It has been transformed into a full-stack, production-grade E-Commerce platform with its own custom backend, database, and real-time capabilities.

### Phase 1: The Monolith Frontend (Initial State)
- **Architecture**: Client-side React only.
- **Data**: Hardcoded JSON lists or external 3rd party APIs.
- **Auth**: stored in `Cookie` but validated against a mock API.
- **State**: Local generic state.

### Phase 2: Backend Integration (Node + Express)
- **Change**: Created `server/` directory.
- **Logic**: Moved business logic from Frontend to Backend.
- **API**: Replaced `https://apis.ccbp.in/...` with `http://localhost:5000/api/...`.
- **Validation**: Introduced `zod` middleware for robust server-side validation.

### Phase 3: Database & Persistence (MongoDB)
- **Change**: Integrated Mongoose.
- **Schema**: Defined `Product.js`, `User.js`, `Order.js`, `Address.js`.
- **Migration**: Seeded database with initial product data (`seeder.js`).

### Phase 4: Scaling & Real-Time (Current State)
- **Performance**: Added MongoDB Indexes and Express Gzip Compression.
- **Real-Time**: Integrated `socket.io` for live order updates.
- **Security**: Added Helmet, Rate Limiting, and HttpOnly Cookies.

---

## 2. Detailed Code Changes

### A. Server Entry Point (`server.js`)
**Transformation**:
- **Initial**: Did not exist.
- **Final**: A robust Express + Socket.io server.
- **Key Changes**:
    - Wrapped `app` in `http.createServer` to allow WebSocket attachment.
    - Added `helmet()` for security headers.
    - Added `compression()` for performance.
    - Added `cookie-parser()` to handle HttpOnly cookies secure auth.

### B. Product Management Logic
**Transformation**:
- **Before**: Frontend filtered a local array.
- **After**: Backend `productController.js` handles filtering via MongoDB Queries.
- **Optimization**:
    - **Search**: Implemented `$regex` search across Title, Description, and Brand.
    - **Pagination**: Added `limit` and `page` query params to prevent data dumps.
    - **Indexing**: Added text indexes to `Product` model for O(log n) search speed.

### C. Order Processing System
**Transformation**:
- **Before**: "Order Success" was just a UI state change; no data was saved.
- **After**: Full persistent Transactional System.
- **Files Created**: `Order.js` (Schema), `orderController.js` (Logic), `orderRoutes.js`.
- **Optimization**:
    - **Batch Query**: Refactored `addOrderItems` to fetch all product prices in ONE database call instead of N calls (one per item).
    - **State Machine**: Added clear status flow: `Pending` -> `Processed` -> `Shipped` -> `Delivered`.

### D. User Authentication
**Transformation**:
- **Before**: Simple POST to external API.
- **After**: Full custom Auth system.
- **Security**:
    - Passwords hashed using `bcrypt` (10 rounds).
    - Tokens signed using `jsonwebtoken` (HS256).
    - Tokens stored in **HttpOnly Cookies** (inaccessible to XSS scripts).

---

## 3. New Features Added (Code Level)

| Feature | Files Modified | Description |
| :--- | :--- | :--- |
| **Reviews** | `Product.js`, `ReviewSection/` | Embedded reviews array in Product schema. Frontend UI to submit/view reviews. |
| **Addresses** | `Address.js`, `AddressManager/` | CRUD operations for shipping addresses. Zod validation for fields. |
| **Seller Dashboard** | `SellerDashboard/` | Portal for adding products and viewing revenue stats. |
| **Real-Time** | `socket.js`, `Header/` | Singleton Socket instance emitting events on order status change. |
| **Image Upload** | `uploadRoutes.js`, `ImageUploader/` | Multer-based file upload system (Local storage). |

## 4. Why These Changes Matter?
1.  **Scalability**: Pagination and Indexing mean the app won't crash when you have 1 million products.
2.  **Security**: Your users' passwords and sessions are now safe from common web attacks.
3.  **UX**: Real-time notifications make the app feel modern and responsive (`User Delight`).
4.  **Maintainability**: Code is split into MVC (Model-View-Controller) pattern, making it easy for teams to work on.
