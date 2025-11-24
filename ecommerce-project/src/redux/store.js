import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './cart/cartSlice'
import productsReducer from '../features/products/productsSlice'
import userNameReducer from '../features/userName/userNameSlice'

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    userName: userNameReducer
  },
})