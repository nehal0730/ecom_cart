import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../middleware/error.js';
import { calculateCartTotals } from '../services/cartService.js';

const MOCK_USER_ID = process.env.MOCK_USER_ID || 'mock-user-123';

export const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ userId: MOCK_USER_ID }).populate(
    'items.productId'
  );

  if (!cart) {
    cart = await Cart.create({ userId: MOCK_USER_ID, items: [] });
  }

  const cartWithTotals = calculateCartTotals(cart);
  res.json(cartWithTotals);
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, qty } = req.body;

  // Validation
  if (!productId) {
    res.status(400);
    const error = new Error('Product ID is required');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const quantity = parseInt(qty) || 1;
  if (quantity < 1 || quantity > 10) {
    res.status(400);
    const error = new Error('Quantity must be between 1 and 10');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    const error = new Error('Product not found');
    error.code = 'NOT_FOUND';
    throw error;
  }

  // Get or create cart
  let cart = await Cart.findOne({ userId: MOCK_USER_ID });
  if (!cart) {
    cart = await Cart.create({ userId: MOCK_USER_ID, items: [] });
  }

  // Check if item already in cart
  const existingItemIndex = cart.items.findIndex(
    (item) => item.productId.toString() === productId
  );

  if (existingItemIndex > -1) {
    // Update quantity
    const newQty = cart.items[existingItemIndex].qty + quantity;
    if (newQty > 10) {
      res.status(400);
      const error = new Error('Cannot add more than 10 items');
      error.code = 'VALIDATION_ERROR';
      throw error;
    }
    cart.items[existingItemIndex].qty = newQty;
  } else {
    // Add new item
    cart.items.push({ productId, qty: quantity });
  }

  await cart.save();
  cart = await cart.populate('items.productId');

  const cartWithTotals = calculateCartTotals(cart);
  res.json(cartWithTotals);
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { qty } = req.body;

  const quantity = parseInt(qty);
  if (isNaN(quantity) || quantity < 1 || quantity > 10) {
    res.status(400);
    const error = new Error('Quantity must be between 1 and 10');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  const cart = await Cart.findOne({ userId: MOCK_USER_ID });
  if (!cart) {
    res.status(404);
    const error = new Error('Cart not found');
    error.code = 'NOT_FOUND';
    throw error;
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.productId.toString() === productId
  );

  if (itemIndex === -1) {
    res.status(404);
    const error = new Error('Item not found in cart');
    error.code = 'NOT_FOUND';
    throw error;
  }

  cart.items[itemIndex].qty = quantity;
  await cart.save();
  await cart.populate('items.productId');

  const cartWithTotals = calculateCartTotals(cart);
  res.json(cartWithTotals);
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ userId: MOCK_USER_ID });
  if (!cart) {
    res.status(404);
    const error = new Error('Cart not found');
    error.code = 'NOT_FOUND';
    throw error;
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.productId.toString() === productId
  );

  if (itemIndex === -1) {
    res.status(404);
    const error = new Error('Item not found in cart');
    error.code = 'NOT_FOUND';
    throw error;
  }

  cart.items.splice(itemIndex, 1);
  await cart.save();
  await cart.populate('items.productId');

  const cartWithTotals = calculateCartTotals(cart);
  res.json(cartWithTotals);
});
