# Document 3: Full Codebase Deep Dive

This document explains every single file in the project.

---

## PART 1: BACKEND (`/server`)

### Root Files
1.  **`server.js`**: The Application Kernel.
    -   **Why**: Initializes the entire backend.
    -   **Flow**: Connects DB -> Applies Middleware (Cors, Helmet, Parser) -> Mounts Routes -> Starts Server (with Socket.io).
    -   **Key Line**: `io.init(httpServer)` injects WebSocket into the HTTP server.
2.  **`socket.js`**:
    -   **Why**: Singleton pattern for Socket.io.
    -   **Logic**: Exports `init(server)` to start it and `getIO()` to retrieve the instance later. This avoids passing the `io` object through every controller function arguments.
3.  **`seeder.js`**:
    -   **Why**: Database population script.
    -   **Logic**: Reads local JSON data and inserts 30+ dummy products into MongoDB so the app isn't empty.
4.  **`.env`**: Stores secrets (MONGO_URI, JWT_SECRET, PORT). *Never commit this to git.*

### Models (`/server/models`)
Defines the structure of data in MongoDB.
1.  **`User.js`**:
    -   Fields: `username`, `email`, `password` (hashed), `isAdmin`.
    -   Method: `matchPassword` compares a plain text password with the stored hash.
2.  **`Product.js`**:
    -   Fields: `title`, `brand`, `price`, `reviews` (Array), `rating`.
    -   Indexes: Text indexes on Title/Brand for fast search.
3.  **`Order.js`**:
    -   Fields: `orderItems` (Array of snapshots), `shippingAddress`, `status` (Enum), `paymentResult`.
    -   Logic: Snapshots product data (price/name) at time of purchase so future price changes don't affect past order history.
4.  **`Address.js`**:
    -   Fields: `user` (Ref), `name`, `mobile`, `pin`, `city`, `state`.

### Controllers (`/server/controllers`)
The "Brain" of the application.
1.  **`productController.js`**:
    -   `getProducts`: Handles complex filtering logic ($regex search, category filter, sort by price). Implements Pagination.
    -   `getProductById`: Fetches detail. Runs a second query for **Recommendations** (Similar products).
    -   `createProduct`: (Admin) Saves new Item.
2.  **`orderController.js`**:
    -   `addOrderItems`: Validates stock, calculates final price server-side (trusting client price is dangerous, so we fetch DB prices). Uses **Batch Queries** for speed.
    -   `updateOrderStatus`: Updates status (`Pending`->`Shipped`) and **Emits Socket Event** `order_updated` to notify client.
3.  **`userController.js`**:
    -   `authUser`: Generates JWT and sends it as an HttpOnly Cookie.
    -   `registerUser`: Hashes password and saves user.
    -   `getUserProfile`: Returns current user info based on JWT.
4.  **`addressController.js`**: CRUD for user addresses.
5.  **`paymentController.js`**:
    -   `createPaymentIntent`: (Mock) Returns a success signal to simulate Razorpay/Stripe.

### Routes (`/server/routes`)
Maps URL endpoints to Controllers.
-   **`productRoutes.js`**: `/api/products`
-   **`orderRoutes.js`**: `/api/orders` (Protected)
-   **`userRoutes.js`**: `/api/users`
-   **`addressRoutes.js`**: `/api/addresses`

### Middleware (`/server/middleware`)
The "Gatekeepers".
1.  **`authMiddleware.js`**:
    -   `protect`: Reads `jwt` cookie. Decodes it. Attaches `req.user` to request. If invalid, returns 401.
2.  **`validationMiddleware.js`**:
    -   Generic wrapper for Zod. Checks `req.body` against a schema. If invalid, returns 400 with details.
3.  **`uploadMiddleware.js`**:
    -   Configures `Multer` to save uploaded images to local `/uploads` folder.

---

## PART 2: FRONTEND (`/src`)

### Entry Points
1.  **`index.js`**: Hooks React into the DOM `root` div. Wraps App in `BrowserRouter`.
2.  **`App.js`**: The Router Configuration.
    -   Defines all Paths (`/`, `/products`, `/login`).
    -   Uses `CartContext.Provider` to share Cart state globally.
    -   Uses `ProtectedRoute` wrapper for private pages.

### Core Components (`/src/components`)
1.  **`Header`**:
    -   Sticky Navigation bar.
    -   **Socket Listener**: Connects to backend socket. Displays Toast if order updates.
    -   Search Bar: Drives the global search.
2.  **`Home`**: Landing page with "Shop Now" CTAs and Banner.
3.  **`LoginForm` / `RegisterForm`**:
    -   Forms with state handling.
    -   Calls `/api/users/login`.
    -   Redirects on success.
4.  **`ProtectedRoute`**:
    -   HOC (Higher Order Component). Checks if Cookie exists. If not, Redirects to `/login`.

### Product Components
1.  **`Products`**: Main catalog page. Contains `AllProductsSection`.
2.  **`AllProductsSection`**:
    -   Fetches product list.
    -   Renders `FiltersGroup` (Sidebar) and `ProductsHeader` (Sort).
3.  **`ProductItemDetails`**:
    -   Fetches single product.
    -   Quantity counter (+/-).
    -   "Add to Cart" button (Updates Context).
    -   **`ReviewSection`**: Child component for displaying and adding reviews.

### Order Components
1.  **`Cart`**:
    -   Consumes `CartContext`.
    -   Lists added items with total price calculation.
    -   "Checkout" button.
2.  **`Checkout`**:
    -   Step 1: Select Address (fetches from Address API).
    -   Step 2: Payment Mock.
    -   Step 3: Confirm.
3.  **`Orders`**:
    -   Fetches `/api/orders/myorders`.
    -   Renders `OrderStatusTimeline` for each order.
    -   Visual "Steppers" show progress.

### Admin/Seller Components
1.  **`SellerDashboard`**:
    -   **Stats**: Fetches revenue data.
    -   **Add Product Form**: Inputs for Title, Price, etc. + **ImageUploader**.
    -   **Order Management**: Table to start/stop orders.

### Context (`/src/context`)
1.  **`CartContext.js`**:
    -   Defines the Shape of global state: `cartList`, `addCartItem`, `removeCartItem`.
    -   Allows any component (Header badge, Product page) to access/modify cart without prop drilling.
