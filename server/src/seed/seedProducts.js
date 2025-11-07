import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import { syncProductsFromFakeStore } from '../services/productService.js';

dotenv.config();

const fallbackProducts = [
  {
    externalId: 'fallback-1',
    name: 'Vibe T-Shirt',
    price: 799,
    currency: 'INR',
    image: 'https://picsum.photos/seed/vibe1/600/400',
    description: 'Soft cotton tee with a relaxed fit. Perfect for everyday wear.',
    category: 'Apparel',
  },
  {
    externalId: 'fallback-2',
    name: 'Denim Jacket',
    price: 2499,
    currency: 'INR',
    image: 'https://picsum.photos/seed/denim2/600/400',
    description: 'Classic denim jacket with modern styling. Durable and timeless.',
    category: 'Apparel',
  },
  {
    externalId: 'fallback-3',
    name: 'Sneakers Pro',
    price: 3499,
    currency: 'INR',
    image: 'https://picsum.photos/seed/sneaker3/600/400',
    description: 'Comfortable running sneakers with advanced cushioning technology.',
    category: 'Footwear',
  },
  {
    externalId: 'fallback-4',
    name: 'Canvas Backpack',
    price: 1899,
    currency: 'INR',
    image: 'https://picsum.photos/seed/backpack4/600/400',
    description: 'Spacious canvas backpack with laptop compartment. Perfect for travel.',
    category: 'Accessories',
  },
  {
    externalId: 'fallback-5',
    name: 'Wireless Headphones',
    price: 4999,
    currency: 'INR',
    image: 'https://picsum.photos/seed/headphone5/600/400',
    description: 'Premium wireless headphones with noise cancellation and 30-hour battery.',
    category: 'Electronics',
  },
];

const seedProducts = async () => {
  try {
    await connectDB();

    const result = await syncProductsFromFakeStore({ force: true, fallbackProducts });

    if (result?.synced) {
      console.log(`${result.synced} products synced successfully`);
    } else {
      console.log('Product sync completed with no changes.');
    }

    process.exit(0);
  } catch (error) {
    console.error(`Error seeding products: ${error.message}`);
    process.exit(1);
  }
};

seedProducts();
