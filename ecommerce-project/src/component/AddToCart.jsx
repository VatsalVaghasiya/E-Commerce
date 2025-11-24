import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import "./AddToCart.css";
import { decrement, setCount } from "../redux/cart/cartSlice";
import { useNavigate } from "react-router-dom";
import Header from "./Header";

const AddToCart = () => {
  const dispatch = useDispatch();
  const [checkData, setCheckData] = useState([]);
  const [discountCode, setDiscountCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const navigate = useNavigate();
  const url = "http://localhost:3000/currentUser";

  useEffect(() => {
    getData();
  }, []);

  function applyDiscount() {
    const code = discountCode.trim();

    if (code === "SAVE15") {
      if (total >= 2000) {
        setDiscount(total * 0.15);
      } else if (total >= 1000) {
        setDiscount(total * 0.1);
        alert("Your order doesn't qualify for SAVE15. SAVE10 applied instead.");
      } else {
        setDiscount(0);
        alert("Your order total is too low for this discount.");
      }
    } else if (code === "SAVE10") {
      if (total >= 1000) {
        setDiscount(total * 0.1);
      } else {
        setDiscount(0);
        alert("Your order total is too low for this discount.");
      }
    } else {
      setDiscount(0);
      alert("Invalid Discount Code");
    }
  }

  async function getData() {
    const userResp = await fetch("http://localhost:3000/currentUserDetail");
    const currentUser = await userResp.json();

    if (!currentUser) {
      alert("No user logged in");
      return;
    }

    const allUsersResp = await fetch("http://localhost:3000/currentUser");
    const users = await allUsersResp.json();
    const loggedInUser = users.find((u) => u.id === currentUser.id);

    if (loggedInUser) {
      setCheckData([loggedInUser]);
    } else {
      setCheckData([]);
    }
  }

  console.log(checkData);
  const cartItems = checkData.flatMap((item) => item.products || []);
  console.log(cartItems);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = subtotal > 0 ? 9.99 : 0;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  async function removeData(productId) {
    const userResp = await fetch("http://localhost:3000/currentUserDetail");
    const currentUser = await userResp.json();

    if (!currentUser) {
      console.log("Not authenticated!");
      return;
    }
    const allUsersResp = await fetch("http://localhost:3000/currentUser");
    const users = await allUsersResp.json();

    const userIndex = users.findIndex((user) => user.id === currentUser.id);

    if (userIndex !== -1 && users[userIndex].products) {
      users[userIndex].products = users[userIndex].products.filter(
        (product) => product.id !== productId
      );

      await fetch(`http://localhost:3000/currentUser/${users[userIndex].id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(users[userIndex]),
      });
      setCheckData([users[userIndex]]);
      dispatch(decrement());
    }
  }

  async function reduceQuantity(productId, quantity) {
    if (quantity === 1) {
      removeData(productId);
    } else {
      const userResp = await fetch("http://localhost:3000/currentUserDetail");
      const currentUser = await userResp.json();

      if (!currentUser) {
        console.log("Not authenticated!");
        return;
      }

      const allUsersResp = await fetch("http://localhost:3000/currentUser");
      const users = await allUsersResp.json();
      const userIndex = users.findIndex((user) => user.id === currentUser.id);

      if (userIndex !== -1 && users[userIndex].products) {
        const productIndex = users[userIndex].products.findIndex(
          (product) => product.id === productId
        );

        if (productIndex !== -1) {
          users[userIndex].products[productIndex].quantity -= 1;
          await fetch(
            `http://localhost:3000/currentUser/${users[userIndex].id}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(users[userIndex]),
            }
          );
          setCheckData([users[userIndex]]);
        }
      }
    }
  }

  async function increaseQuantity(productId, quantity) {
    const userResp = await fetch("http://localhost:3000/currentUserDetail");
    const currentUser = await userResp.json();

    if (!currentUser) {
      console.log("Not authenticated!");
      return;
    }

    const allUsersResp = await fetch("http://localhost:3000/currentUser");
    const users = await allUsersResp.json();

    const userIndex = users.findIndex((user) => user.id === currentUser.id);

    if (userIndex !== -1 && users[userIndex].products) {
      const productIndex = users[userIndex].products.findIndex(
        (product) => product.id === productId
      );

      if (productIndex !== -1) {
        users[userIndex].products[productIndex].quantity += 1;

        await fetch(
          `http://localhost:3000/currentUser/${users[userIndex].id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(users[userIndex]),
          }
        );
        setCheckData([users[userIndex]]);
      }
    }
  }

  function productDetail(id) {
    navigate("/productdetail/" + id);
  }

  function checkOutPage() {
    navigate("/checkout", { state: { cartItems } });
  }

  async function clearAllCart() {
    const userResp = await fetch("http://localhost:3000/currentUserDetail");
    const currentUser = await userResp.json();

    if (!currentUser) {
      console.log("Not authenticated!");
      return;
    }

    const allUsersResp = await fetch("http://localhost:3000/currentUser");
    const users = await allUsersResp.json();
    const userIndex = users.findIndex((user) => user.id === currentUser.id);

    if (userIndex !== -1) {
      users[userIndex].products = [];
      
      await fetch(`http://localhost:3000/currentUser/${users[userIndex].id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(users[userIndex]),
      });
      
      // FIX: Only set the current user's data, not all users
      setCheckData([users[userIndex]]);
      dispatch(setCount(0));
    }
  }

  return (
    <>
      <Header />
      <div className="cart-container">
        <h1>Your Cart</h1>

        {cartItems.length === 0 ? (
          <p className="empty-cart">
            🛍️ Your cart is empty. Go add some products!
          </p>
        ) : (
          <div className="cart-grid">
            <div className="cart-items container-fluid">
              <div className="row gy-3">
                <div className="col-12 d-none d-md-flex align-items-center border-bottom pb-2 mb-2">
                  <div className="col-md-2 text-center">
                    <h6 className="mb-0 fw-bold text-muted">Product</h6>
                  </div>
                  <div className="col-md-4 text-start ps-3">
                    <h6 className="mb-0 fw-bold text-muted">Details</h6>
                  </div>
                  <div className="col-md-3 text-center">
                    <h6 className="mb-0 fw-bold text-muted">Quantity</h6>
                  </div>
                  <div className="col-md-2 text-center">
                    <h6 className="mb-0 fw-bold text-muted">Subtotal</h6>
                  </div>
                  <div className="col-md-1 text-center">
                    <h6 className="mb-0 fw-bold text-muted">Remove</h6>
                  </div>
                </div>

                {cartItems.map((item, i) => (
                  <div
                    key={i}
                    className="cart-item col-12 d-flex flex-column flex-md-row align-items-center justify-content-between border-bottom pb-3"
                  >
                    <div
                      className="col-12 col-md-2 d-flex justify-content-center justify-content-md-center"
                      onClick={() => productDetail(item.id)}
                      style={{ cursor: "pointer" }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ height: "auto", width: "120px" }}
                      />
                    </div>

                    <div
                      className="col-12 col-md-4 text-center text-md-start mt-2 mt-md-0 ps-md-3"
                      onClick={() => productDetail(item.id)}
                      style={{ cursor: "pointer" }}
                    >
                      <h5 className="mb-1">{item.name}</h5>
                      <p className="mb-0 fw-semibold text-muted">
                        ${item.price.toFixed(2)}
                      </p>
                    </div>

                    <div className="col-12 col-md-3 d-flex justify-content-center align-items-center mt-3 mt-md-0">
                      <div className="input-group w-auto justify-content-center">
                        <input
                          type="button"
                          value="-"
                          onClick={() => reduceQuantity(item.id, item.quantity)}
                          className="button-minus border rounded-circle icon-shape icon-sm mx-1 lh-0"
                        />
                        <input
                          value={item.quantity}
                          min={0}
                          name="quantity"
                          className="quantity-field border-0 text-center w-25"
                          disabled
                          readOnly
                        />
                        <input
                          type="button"
                          value="+"
                          onClick={() => increaseQuantity(item.id)}
                          className="button-plus border rounded-circle icon-shape icon-sm lh-0"
                        />
                      </div>
                    </div>

                    <div className="col-12 col-md-2 d-flex justify-content-center align-items-center mt-3 mt-md-0">
                      <p className="mb-0 fw-bold fs-5">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <div className="col-12 col-md-1 d-flex justify-content-center mt-3 mt-md-0">
                      <button
                        className="btn p-0 border-0 bg-transparent text-danger"
                        onClick={() => removeData(item.id, item.isAdd)}
                        title="Remove"
                      >
                        <i className="bi bi-trash fs-5"></i>
                      </button>
                    </div>
                  </div>
                ))}

                <div className="col-12 d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 pt-3 border-top">
                  <button
                    className="btn btn-outline-primary px-4 py-2 mb-3 mb-md-0"
                    onClick={() => window.history.back()}
                  >
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Shop
                  </button>
                  <button
                    className="btn btn-outline-danger px-4 py-2"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Are you sure you want to clear your cart?"
                        )
                      ) {
                        clearAllCart();
                      }
                    }}
                  >
                    <i className="bi bi-trash me-2"></i>
                    Clear All
                  </button>
                </div>
              </div>
            </div>

            <div className="cart-summary p-3 border rounded shadow-sm bg-white">
              <h2 className="fw-semibold mb-4 text-center text-md-start">
                Order Summary
              </h2>

              <div className="summary-row d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row d-flex justify-content-between mb-2">
                <span>Shipping</span>
                <span>${shipping.toFixed(2)}</span>
              </div>
              <div className="summary-row d-flex justify-content-between mb-2">
                <span>Tax (10%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>

              <div className="discount-section mt-3 mb-3">
                <h5 className="fw-semibold mt-3">Coupon Code</h5>
                <p className="text-muted small">
                  Enter your coupon code if you have one
                </p>
                <div className="input-group">
                  <input
                    type="text"
                    id="discount"
                    className="form-control"
                    placeholder="Enter code"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                  />
                  <button
                    className="btn btn-dark fw-semibold"
                    onClick={applyDiscount}
                  >
                    Apply
                  </button>
                </div>
                {discount > 0 && (
                  <p className="text-success small mt-2">
                    Discount applied: -${discount.toFixed(2)}
                  </p>
                )}
              </div>

              <hr />

              <div className="summary-total d-flex justify-content-between mb-3">
                <strong>Total</strong>
                <strong>${(total - discount).toFixed(2)}</strong>
              </div>

              <button
                className="checkout-btn btn btn-warning w-100 fw-semibold"
                onClick={checkOutPage}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AddToCart;