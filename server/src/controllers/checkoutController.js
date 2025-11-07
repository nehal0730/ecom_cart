import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import { asyncHandler } from '../middleware/error.js';
import { calculateCartTotals } from '../services/cartService.js';

const MOCK_USER_ID = process.env.MOCK_USER_ID || 'mock-user-123';

export const processCheckout = asyncHandler(async (req, res) => {
  const { customer } = req.body;

  // Validate customer info
  if (!customer || !customer.name || !customer.email) {
    res.status(400);
    const error = new Error('Customer name and email are required');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(customer.email)) {
    res.status(400);
    const error = new Error('Invalid email format');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  // Get cart
  const cart = await Cart.findOne({ userId: MOCK_USER_ID }).populate(
    'items.productId'
  );

  if (!cart || cart.items.length === 0) {
    res.status(400);
    const error = new Error('Cart is empty');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  // Calculate totals
  const cartWithTotals = calculateCartTotals(cart);

  // Create order
  const orderItems = cart.items.map((item) => ({
    productId: item.productId._id,
    qty: item.qty,
    price: item.productId.price,
  }));

  const order = await Order.create({
    userId: MOCK_USER_ID,
    items: orderItems,
    subtotal: cartWithTotals.subtotal,
    tax: cartWithTotals.tax,
    total: cartWithTotals.total,
    customer: {
      name: customer.name,
      email: customer.email,
    },
  });

  // Clear cart
  cart.items = [];
  await cart.save();

  // Populate order for response
  const populatedOrder = await Order.findById(order._id).populate(
    'items.productId'
  );

  // Format receipt
  const receipt = {
    receiptId: populatedOrder._id,
    items: populatedOrder.items.map((item) => ({
      id: item.productId._id,
      name: item.productId.name,
      price: item.price,
      qty: item.qty,
      lineTotal: item.price * item.qty,
    })),
    subtotal: populatedOrder.subtotal,
    tax: populatedOrder.tax,
    total: populatedOrder.total,
    customer: populatedOrder.customer,
    timestamp: populatedOrder.createdAt,
  };

  res.status(201).json(receipt);
});
