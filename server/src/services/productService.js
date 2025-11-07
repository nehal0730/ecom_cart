import Product from '../models/Product.js';

const DEFAULT_FAKE_STORE_URL = 'https://fakestoreapi.com/products?limit=10';
const DEFAULT_USD_TO_INR_RATE = Number(process.env.USD_TO_INR_RATE || 82.5);

const normalizePrice = (rawPrice) => {
  if (typeof rawPrice !== 'number' || Number.isNaN(rawPrice)) {
    return 0;
  }
  return Math.max(Math.round(rawPrice * DEFAULT_USD_TO_INR_RATE), 0);
};

const mapToProductPayload = (item, fallbackIndex = 0) => {
  if (!item) return null;

  let price = 0;
  if (typeof item.price === 'number' && !Number.isNaN(item.price)) {
    if (item.currency === 'INR' || item.priceCurrency === 'INR' || item.unit === 'INR' || item.price > 1000) {
      price = Math.max(Math.round(item.price), 0);
    } else {
      price = normalizePrice(item.price);
    }
  } else if (typeof item.inrPrice === 'number' && !Number.isNaN(item.inrPrice)) {
    price = Math.max(Math.round(item.inrPrice), 0);
  } else if (typeof item.priceInINR === 'number' && !Number.isNaN(item.priceInINR)) {
    price = Math.max(Math.round(item.priceInINR), 0);
  }

  const image = item.image || item.thumbnail || '';
  const description = item.description || item.summary || 'No description available.';
  const name = item.name || item.title || `Product ${fallbackIndex + 1}`;

  if (!price || !image || !description || !name) {
    return null;
  }

  return {
    externalId: item.externalId || (item.id != null ? String(item.id) : undefined),
    name,
    price,
    image,
    description,
    category: item.category || item.department || 'General',
  };
};

export const syncProductsFromFakeStore = async ({ force = false, fallbackProducts = [] } = {}) => {
  if (!force) {
    const existingCount = await Product.countDocuments();
    if (existingCount > 0) {
      return { skipped: true, reason: 'catalog already populated', count: existingCount };
    }
  } else {
    await Product.deleteMany({});
  }

  const apiUrl = process.env.FAKE_STORE_API_URL?.trim() || DEFAULT_FAKE_STORE_URL;

  let upstreamProducts = [];
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`Fake Store API responded with ${response.status}`);
    }
    upstreamProducts = await response.json();
  } catch (error) {
    if (!fallbackProducts.length) {
      throw new Error(`Failed to fetch products from Fake Store API: ${error.message}`);
    }
    upstreamProducts = fallbackProducts;
  }

  if (!Array.isArray(upstreamProducts) || upstreamProducts.length === 0) {
    if (!fallbackProducts.length) {
      throw new Error('Fake Store API returned no products.');
    }
    upstreamProducts = fallbackProducts;
  }

  const operations = upstreamProducts
    .map((item, index) => mapToProductPayload(item, index))
    .filter(Boolean)
    .map((payload) => ({
      updateOne: {
        filter: payload.externalId ? { externalId: payload.externalId } : { name: payload.name },
        update: { $set: payload },
        upsert: true,
      },
    }));

  if (!operations.length) {
    throw new Error('No valid products available after processing Fake Store data.');
  }

  await Product.bulkWrite(operations, { ordered: false });

  return { synced: operations.length };
};
