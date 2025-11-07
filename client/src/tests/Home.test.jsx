import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import userEvent from '@testing-library/user-event';
import Home from '../pages/Home';
import productsReducer from '../features/products/productsSlice';
import cartReducer from '../features/cart/cartSlice';
import toastReducer from '../features/toast/toastSlice';

const mockProducts = [
  {
    _id: '1',
    name: 'Test Product',
    price: 1000,
    image: 'test.jpg',
    description: 'Test description',
  },
];

const renderWithProviders = (
  ui,
  {
    preloadedState = {},
    store = configureStore({
      reducer: {
        products: productsReducer,
        cart: cartReducer,
        toast: toastReducer,
      },
      preloadedState,
    }),
    ...renderOptions
  } = {}
) => {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <BrowserRouter>{children}</BrowserRouter>
      </Provider>
    );
  }
  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
};

describe('Home Page', () => {
  it('renders products grid', () => {
    renderWithProviders(<Home />, {
      preloadedState: {
        products: {
          items: mockProducts,
          loading: false,
          error: null,
        },
        cart: {
          items: [],
          loading: false,
        },
      },
    });

    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    renderWithProviders(<Home />, {
      preloadedState: {
        products: {
          items: [],
          loading: true,
          error: null,
        },
        cart: { items: [], loading: false },
      },
    });

    expect(screen.getByText('Our Products')).toBeInTheDocument();
  });

  it('shows error state', () => {
    renderWithProviders(<Home />, {
      preloadedState: {
        products: {
          items: [],
          loading: false,
          error: 'Failed to load',
        },
        cart: { items: [], loading: false },
      },
    });

    expect(screen.getByText('Failed to load')).toBeInTheDocument();
  });
});
