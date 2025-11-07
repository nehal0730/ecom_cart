# Mock E-Commerce Cart

A full-stack shopping cart application built for the Vibe Commerce screening assignment. The project showcases a typical e-commerce flow with products, cart management, and a mock checkout experience. The stack consists of a React + Vite frontend and a Node.js + Express backend backed by MongoDB for persistence.

## Project Structure

```
.
├── client/   # React frontend (Vite)
└── server/   # Node/Express backend
```

## Features

- Product catalogue grid with responsive layout
- Add-to-cart flow with per-product loading feedback
- Cart page with quantity adjustments, item removal, and live totals
- Checkout form (name + email) and success receipt modal
- Toast notifications for success/error messaging
- MongoDB persistence for a mock user cart
- RESTful API with validation and error handling middleware
- Automatic product sync from the Fake Store API (falls back to curated fixtures if unavailable)
- Jest + Testing Library setup (client) ready for UI tests
- Tailwind CSS theme with custom design enhancements

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- MongoDB instance (local or Atlas)

### 1. Clone the Repository

```bash
git clone <your-fork-url>
cd <repo-folder>
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in `server/` (see also `server/ENV.EXAMPLE`):

```env
MONGODB_URI=mongodb://localhost:27017/ecommerce
PORT=4000
# FAKE_STORE_API_URL=https://fakestoreapi.com/products?limit=10
# USD_TO_INR_RATE=82.5
```

Seed sample products (optional but recommended the first time):

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev    # or: npm start
```

### 3. Frontend Setup

```bash
cd ../client
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api` calls to the backend.

## REST API Summary

| Method | Endpoint                | Description                              |
| ------ | ------------------------ | ---------------------------------------- |
| GET    | `/api/products`         | Fetch available products                  |
| GET    | `/api/cart`             | Fetch cart + totals for mock user         |
| POST   | `/api/cart`             | Add/update `{ productId, qty }`           |
| PATCH  | `/api/cart/:productId`  | Update quantity for an item               |
| DELETE | `/api/cart/:productId`  | Remove item from cart                     |
| POST   | `/api/checkout`         | Mock checkout + receipt                    |

### Example Requests/Responses

- GET `/api/products`

```json
[
  {
    "_id": "665f...",
    "externalId": "1",
    "name": "Product 1",
    "price": 1499,
    "image": "https://...",
    "description": "...",
    "category": "..."
  }
]
```

- POST `/api/cart`

Request
```json
{ "productId": "665f...", "qty": 2 }
```

Response
```json
{
  "items": [
    { "productId": "665f...", "qty": 2, "price": 1499, "lineTotal": 2998 }
  ],
  "subtotal": 2998,
  "tax": 300,
  "total": 3298
}
```

- POST `/api/checkout`

Request
```json
{ "customer": { "name": "Jane", "email": "jane@example.com" } }
```

Response
```json
{
  "receiptId": "RCT-2024-0001",
  "timestamp": 1710000000000,
  "customer": { "name": "Jane", "email": "jane@example.com" },
  "items": [ ... ],
  "subtotal": 2998,
  "tax": 300,
  "total": 3298
}
```

## Testing

### Client tests
```bash
cd client
npm test
```

### Server tests
We added minimal API tests (health + products):
```bash
cd server
# Ensure MongoDB is running locally
npm test
```

## Demo

📽️ *Add your Loom/YouTube link here once recorded.*

## Screenshots

Add screenshots/GIFs for: Products grid, Cart, Checkout, Receipt modal.

## Deployment

- Deploy the frontend and backend separately (e.g., Vercel/Netlify for client, Render/Fly/Heroku for server).
- Update CORS and API URLs as needed for production.

## Roadmap / Enhancements

- Integrate real product data (e.g., Fake Store API) ✅
- Add authentication and multi-user carts
- Expand test coverage (API + UI flows)
- Build CI workflow for lint/test automation

## License

This project is provided for the Vibe Commerce coding assessment. Feel free to adapt or extend as needed. 