import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './productsSlice';
import cartReducer from './cartSlice';
import toastReducer from './toastSlice';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    toast: toastReducer,
  },
});