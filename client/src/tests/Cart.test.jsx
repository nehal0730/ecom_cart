import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import Cart from '../pages/Cart';
import cartReducer from '../features/cart/cartSlice';
import toastReducer from '../features/toast/toastSlice';

const mockCartItems = [
  {
    id: '1',
    productId: '1',
    name: 'Test Product',
    price: 1000,
    qty: 2,
    lineTotal: 2000,
    image: 'test.jpg',
  },
];

const renderCart = (cartState) => {
  const store = configureStore({
    reducer: {
      cart: cartReducer,
      toast: toastReducer,
    },
    preloadedState: {
      cart: cartState,
    },
  });

  return render(
    <Provider store={store}>
      <BrowserRouter>
        <Cart />
      </BrowserRouter>
    </Provider>
  );
};

describe('Cart Page', () => {
  it('shows empty cart message', () => {
    renderCart({
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0,
      loading: false,
    });

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('displays cart items', () => {
    renderCart({
      items: mockCartItems,
      subtotal: 2000,
      tax: 200,
      total: 2200,
      loading: false,
    });

    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('shows order summary', () => {
    renderCart({
      items: mockCartItems,
      subtotal: 2000,
      tax: 200,
      total: 2200,
      loading: false,
    });

    expect(screen.getByText('Order Summary')).toBeInTheDocument();
  });
});

// ==================== client/src/__tests__/formatCurrency.test.js ====================
import { formatCurrency } from '../lib/currency';

describe('formatCurrency', () => {
  it('formats amount in INR', () => {
    expect(formatCurrency(1000)).toBe('₹1,000');
    expect(formatCurrency(50000)).toBe('₹50,000');
    expect(formatCurrency(100000)).toBe('₹1,00,000');
  });

  it('handles zero', () => {
    expect(formatCurrency(0)).toBe('₹0');
  });

  it('rounds to nearest rupee', () => {
    expect(formatCurrency(1234.56)).toBe('₹1,235');
  });
});