# Stride

Stride is a MERN sneaker store for shoppers who want to find a pair in their size and place a guest order without creating an account. The catalog has nine sample shoes with prices in Indian rupees.

![Stride sneaker store on desktop](docs/store.png)

[View the mobile layout](docs/mobile.png)

## Run locally

Use Node.js 22.12 or newer, npm and a running MongoDB instance. In the project root, run the following PowerShell commands on first setup.

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Open the Vite address shown in the terminal, normally http://localhost:5173. Express defaults to port 5000. If it is busy, change PORT in .env before starting. Vite forwards /api requests to the configured port.

The example configuration uses mongodb://127.0.0.1:27017/stride. For Atlas, set MONGODB_URI in .env to your own connection string with a database name. Keep credentials out of Git. The server automatically inserts missing sample products on startup.

To run a built version, stop the development servers and run `npm run build` followed by `npm start`. Open http://127.0.0.1:5000 or the configured port.

## Try the store

1. Search for “Volt” or filter by Running. Sort by price or tap the heart to save a sneaker.
2. Open Volt Runner, select UK 8 and add it to the bag.
3. Increase the quantity to two. Refresh the page and reopen the bag. The total should be ₹7,998.
4. Check out using fictional delivery details. The demo expects a 10-digit Indian mobile number and a six-digit PIN code.
5. Place the order. The confirmation shows the MongoDB order ID and amount due. The bag clears after a successful response.

## How it works

| File | Responsibility |
| --- | --- |
| src/App.jsx | Fetches products, applies filters and keeps the bag and wishlist in browser storage |
| src/Product.jsx | Shows product cards, details and available UK sizes |
| src/Bag.jsx | Updates quantities, collects delivery details and submits an order |
| server/index.js | Starts Express after Mongoose connects, mounts the API and serves the built React app |
| server/models.js | Defines MongoDB products and orders |
| server/products.js and server/seed.js | Supply the sample catalog and insert missing records by product ID |
| server/api.js | Handles HTTP requests |
| server/order.js | Validates the customer and each item, then calculates the total from database prices |

The interface uses React, CSS, Lucide icons and locally bundled fonts. Vite builds the frontend. Express runs on Node.js and talks to MongoDB through Mongoose.

## API

| Method | Path | Response |
| --- | --- | --- |
| GET | /api/products | Product list |
| GET | /api/products/volt | One sneaker, or HTTP 404 for an unknown ID |
| POST | /api/orders | HTTP 201 with the order ID and total, or HTTP 400 for invalid details |

Each cart line sends only productId, size and quantity. Express looks up the shoe and stores its current name and unit price with the order so the receipt stays accurate if catalog prices change.

## Testing and limits

Run `npm test` for tests of price calculation, invalid delivery details, duplicate items, sizes and quantities. The walkthrough above doubles as a browser smoke test. In MongoDB Compass, inspect the orders collection and match the saved document to the confirmation ID.

This is a local cash-on-delivery demo. No real payments, shipping, accounts or inventory reservations are provided. Cart data stays in one browser. The database stores delivery details, so use fictional data. Each size is limited to ten pairs per order.

## AI development experience

OpenAI Codex helped with implementation and testing. Product visuals were generated with OpenAI image generation.

### Code0 activity log

No Code0 activities have been verified yet. For each activity, record the actual suggestion, how it was independently checked and what changed.
