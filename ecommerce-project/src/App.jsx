import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./component/Home";
import AddToCart from "./component/AddToCart";
import Checkout from "./component/Checkout";
import "./App.css";
import ProductDetail from "./component/ProductDetail";
import OrderSuccess from "./component/OrderSuccess";
import Login from "./component/Login";
import ForgotPassword from "./component/ForgotPassword";
import Profile from './component/Profile'

const App = () => {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart([...cart, product]);
  };

  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home addToCart={addToCart} />} />
        <Route
          path="/cart"
          element={
            <AddToCart cartItems={cart} removeFromCart={removeFromCart} />
          }
        />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/productdetail/:id" element={<ProductDetail />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/forgot-password/:id" element={<ForgotPassword />} />
        <Route path="/profile" element={<Profile />} />

      </Routes>
    </>
  );
};

export default App;
