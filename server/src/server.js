import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import checkoutRoutes from './routes/checkout.js';
import { notFound, errorHandler } from './middleware/error.js';
import { syncProductsFromFakeStore } from './services/productService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/checkout', checkoutRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

let httpServer;

export const startServer = async () => {
  if (httpServer) {
    return httpServer;
  }

  try {
    await connectDB();

    try {
      const result = await syncProductsFromFakeStore();
      if (result?.synced) {
        console.log(`Synced ${result.synced} product(s) from Fake Store API.`);
      } else if (result?.skipped) {
        console.log(`Product sync skipped: ${result.reason || 'already populated'}`);
      }
    } catch (syncError) {
      console.warn(`Failed to sync products from Fake Store API: ${syncError.message}`);
    }

    httpServer = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    return httpServer;
  } catch (error) {
    console.error('Error starting server:', error.message);
    process.exit(1);
  }
};

// Only auto-start outside of tests
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;