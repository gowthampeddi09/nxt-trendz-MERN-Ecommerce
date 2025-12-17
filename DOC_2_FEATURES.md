# Document 2: Features Specification

## 1. Authentication System
**Goal**: Securely manage user identity.
-   **Register**: (`POST /api/users`) Users sign up with Username, Email, Password. Password is hashed.
-   **Login**: (`POST /api/users/login`) Validates credentials. Sets `jwt_token` HttpOnly cookie.
-   **Logout**: Clears the cookie.
-   **Google Login**: (Optional) Framework in place for OAuth integration.

## 2. Product Discovery Engine
**Goal**: Help users find exactly what they want.
-   **Global Search**: Top bar searches across Name, Description, Brand, Category.
-   **Filters**:
    -   **Category**: Filter by "Clothing", "Electronics", etc.
    -   **Rating**: Filter by "4 Stars & Up".
    -   **Sorting**: Sort by Price (High-Low / Low-High) or Relevance.
-   **Pagination**: Smoothly browse thousands of items (20 items per page).

## 3. Product Details & AI
**Goal**: Provide rich information and cross-sell.
-   **Deep Details**: Shows high-res image, stock status, description, specs.
-   **Reviews & Ratings**: User-submitted 1-5 star ratings with comments and photos.
-   **Smart Recommendations**: The "Similar Products" section automatically finds items with the same Brand/Category and high ratings to suggest to the user.

## 4. Shopping Experience
**Goal**: Seamless path to purchase.
-   **Cart**:
    -   Add items with Quantity control (+/-).
    -   Persistent Cart state (React Context).
    -   Total Price calculation summary.
-   **Checkout**:
    -   Select Saved Address.
    -   Choose Payment Method (COD, Card, Net Banking).
    -   Order Summary review.

## 5. Order Management System (OMS)
**Goal**: Transparency in fulfillment.
-   **Order History**: "My Orders" page lists all past purchases sorted by date.
-   **Visual Timeline**: A GitHub-style progress tracker showing exactly where the package is (`Pending` -> `Shipped` -> `Delivered`).
-   **Real-Time Alerts**: If you keep the app open, you get a "Toast Notification" instantly when your order status changes.

## 6. User Profile & Settings
**Goal**: Personalization.
-   **Address Book**: Store multiple delivery addresses (Home, Work).
-   **Edit Profile**: Update username or bio.

## 7. Seller Dashboard (Admin Features)
**Goal**: Manage the business.
-   **Revenue Stats**: View Total Revenue, Total Orders.
-   **Recent Orders**: A table of recent transactions with actions to "Mark as Delivered".
-   **Add Product**: Form to upload new products to the store (includes Image Upload).

## 8. Technical Features (The "Invisible" Ones)
-   **Security Shield**: Brute-force protection (Rate Limiting).
-   **Validation**: Invalid emails or short passwords are rejected instantly.
-   **Performance**: Responses are compressed (Gzip) for fast loading on 4G networks.
