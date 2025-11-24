import React, { useActionState, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "./Header";

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [buyNow, setBuyNow] = useState(null);
  const [discountCode, setDiscountCode] = useState("");
  const [discount, setDiscount] = useState(0);

  const [formValues, setFormValues] = useState({
    country: "",
    firstName: "",
    lastName: "",
    companyName: "",
    address: "",
    email: "",
    phone: "",
  });

  const cartItems = location.state?.cartItems || [];
  const buyNowFromState = location.state?.buyNowItems || [];

  useEffect(() => {
    buyNowData();
  }, []);

  async function buyNowData() {
    const resp = await fetch("http://localhost:3000/buyNowDetail");
    const response = await resp.json();
    setBuyNow(response);
  }

  const isFromCart = cartItems.length > 0;
  const isFromBuyNow = buyNow?.products && cartItems.length === 0;
  const cartSubTotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const buyNowSubTotal = isFromBuyNow
    ? buyNow.products.price * buyNow.products.quantity
    : 0;

  const subTotal = isFromCart ? cartSubTotal : buyNowSubTotal;
  const shipping = subTotal > 0 ? 9.99 : 0;
  const tax = subTotal * 0.1;
  const finalTotal = subTotal + shipping + tax;

  const totalItems = isFromCart
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : buyNow?.products?.quantity || 1;

  function applyDiscount() {
    const code = discountCode.trim();
    if (code === "SAVE15") {
      if (finalTotal >= 2000) {
        setDiscount(finalTotal * 0.15);
      } else if (finalTotal >= 1000) {
        setDiscount(finalTotal * 0.1);
        alert("Your order doesn’t qualify for SAVE15. SAVE10 applied instead.");
      } else {
        setDiscount(0);
        alert("Order total too low.");
      }
    } else if (code === "SAVE10") {
      if (finalTotal >= 1000) setDiscount(finalTotal * 0.1);
      else alert("Order total too low for SAVE10.");
    } else {
      alert("Invalid code");
      setDiscount(0);
    }
  }

  const [state, submitData, isPending] = useActionState(
    async (prevState, formData) => {
      const values = Object.fromEntries(formData.entries());
      const errors = {};

      if (!values.country || values.country === "Select a country")
        errors.country = "Country is required";
      if (!values.firstName) errors.firstName = "First name is required";
      if (!values.lastName) errors.lastName = "Last name is required";
      if (!values.address) errors.address = "Address is required";
      if (!values.email) errors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(values.email))
        errors.email = "Invalid email format";
      if (!values.phone) errors.phone = "Phone number is required";

      if (Object.keys(errors).length > 0) return { errors };

      await new Promise((res) => setTimeout(res, 500));

      await setData();

      navigate("/order-success");
      return {
        success: `Order placed successfully, ${values.firstName}!`,
        errors: {},
      };

      async function setData() {
        const userResp = await fetch("http://localhost:3000/currentUserDetail");
        const currentUser = await userResp.json();

        if (!currentUser) return;

        const usersResp = await fetch("http://localhost:3000/currentUser");
        const users = await usersResp.json();
        const userIndex = users.findIndex((u) => u.id === currentUser.id);

        const orderResp = await fetch("http://localhost:3000/userOrderDetail");
        const allOrders = await orderResp.json();

        const existingOrder = allOrders.find((o) => o.id === currentUser.id);

        const newOrderInfo = {
          total: finalTotal,
          totalItems: totalItems,
          orderNumber: `#ORD-${String(
            (existingOrder?.productDetail.length || 0) + 1
          ).padStart(6, "0")}`,
          orderDate: new Date().toISOString(),
        };

        const updatedUserOrder = existingOrder
          ? {
              ...existingOrder,
              totalOrder: (existingOrder.totalOrder || 0) + 1,
              totalSpent: (existingOrder.totalSpent || 0) + finalTotal,
              totalItems: (existingOrder.totalItems || 0) + totalItems,
              productDetail: [...existingOrder.productDetail, newOrderInfo],
            }
          : {
              id: currentUser.id,
              totalOrder: 1,
              totalSpent: finalTotal,
              totalItems: totalItems,
              productDetail: [newOrderInfo],
            };

        await fetch(
          existingOrder
            ? `http://localhost:3000/userOrderDetail/${currentUser.id}`
            : "http://localhost:3000/userOrderDetail",
          {
            method: existingOrder ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedUserOrder),
          }
        );
        if (isFromCart) {
          users[userIndex].products = [];

          await fetch(
            `http://localhost:3000/currentUser/${users[userIndex].id}`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(users[userIndex]),
            }
          );
        }
        else if (isFromBuyNow) {
          await fetch("http://localhost:3000/buyNowDetail", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          });
        }
      }
    },
    { errors: {}, success: null }
  );

  const { errors, success } = state;

  const handleChange = (e) => {
    setFormValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <>
      <Header />

      <div className="container my-5">
        <div className="row g-4">
          <div className="col-12 col-lg-7">
            <div className="p-4 border rounded bg-white shadow-sm">
              <h3 className="fw-bold mb-4">Billing Details</h3>

              <form className="row g-3" action={submitData}>
                <div className="col-12">
                  <label className="form-label">Country *</label>
                  <select
                    name="country"
                    className={`form-select ${
                      errors.country ? "is-invalid" : ""
                    }`}
                    value={formValues.country}
                    onChange={handleChange}
                  >
                    <option>Select a country</option>
                    <option>United States</option>
                    <option>Canada</option>
                    <option>India</option>
                  </select>
                  {errors.country && (
                    <small className="text-danger">{errors.country}</small>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    className={`form-control ${
                      errors.firstName ? "is-invalid" : ""
                    }`}
                    value={formValues.firstName}
                    onChange={handleChange}
                  />
                  {errors.firstName && (
                    <small className="text-danger">{errors.firstName}</small>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    className={`form-control ${
                      errors.lastName ? "is-invalid" : ""
                    }`}
                    value={formValues.lastName}
                    onChange={handleChange}
                  />
                  {errors.lastName && (
                    <small className="text-danger">{errors.lastName}</small>
                  )}
                </div>

                <div className="col-12">
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    name="companyName"
                    className="form-control"
                    value={formValues.companyName}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Address *</label>
                  <input
                    type="text"
                    name="address"
                    className={`form-control ${
                      errors.address ? "is-invalid" : ""
                    }`}
                    value={formValues.address}
                    onChange={handleChange}
                  />
                  {errors.address && (
                    <small className="text-danger">{errors.address}</small>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    name="email"
                    className={`form-control ${
                      errors.email ? "is-invalid" : ""
                    }`}
                    value={formValues.email}
                    onChange={handleChange}
                  />
                  {errors.email && (
                    <small className="text-danger">{errors.email}</small>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Phone *</label>
                  <input
                    type="text"
                    name="phone"
                    className={`form-control ${
                      errors.phone ? "is-invalid" : ""
                    }`}
                    value={formValues.phone}
                    onChange={handleChange}
                  />
                  {errors.phone && (
                    <small className="text-danger">{errors.phone}</small>
                  )}
                </div>

                {success && <p className="text-success">{success}</p>}

                <button
                  type="submit"
                  className="btn btn-dark w-100 py-2 fw-semibold rounded-pill mt-3"
                  disabled={isPending}
                >
                  {isPending ? "Placing order..." : "Place Order"}
                </button>
              </form>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="p-4 border rounded bg-white shadow-sm mb-4">
              <h4 className="fw-semibold mb-3">Coupon Code</h4>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Coupon Code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                />
                <button
                  className="btn btn-dark fw-semibold px-4"
                  onClick={applyDiscount}
                >
                  Apply
                </button>
              </div>

              {discount > 0 && (
                <p className="text-success mt-2">
                  Discount Applied: -${discount.toFixed(2)}
                </p>
              )}
            </div>

            <div className="p-4 border rounded bg-white shadow-sm">
              <h4 className="fw-semibold mb-3">Your Order</h4>

              <table className="table">
                <tbody>
                  {isFromCart &&
                    cartItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          {item.name} × <strong>{item.quantity}</strong>
                        </td>
                        <td className="text-end">
                          ${(item.price * item.quantity).toFixed(2)}
                        </td>
                      </tr>
                    ))}

                  {isFromBuyNow && (
                    <tr>
                      <td>
                        {buyNow.products.name} ×{" "}
                        <strong>{buyNow.products.quantity}</strong>
                      </td>
                      <td className="text-end">
                        $
                        {(
                          buyNow.products.price * buyNow.products.quantity
                        ).toFixed(2)}
                      </td>
                    </tr>
                  )}

                  <tr>
                    <td className="fw-semibold">Subtotal</td>
                    <td className="text-end">${subTotal.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>Shipping</td>
                    <td className="text-end">${shipping.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>Tax (10%)</td>
                    <td className="text-end">${tax.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="fw-bold">Total</td>
                    <td className="text-end fw-bold">
                      ${(finalTotal - discount).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Checkout;
