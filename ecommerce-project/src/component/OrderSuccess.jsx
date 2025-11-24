import React from "react";
import { useNavigate } from "react-router-dom";
import { FaCheck } from "react-icons/fa";
import Header from "./Header";


const OrderSuccess = () => {
  const navigate = useNavigate();

  return (
    <>
    <Header />
    <div
      className="d-flex flex-column justify-content-center align-items-center text-center vh-100"
      style={{ backgroundColor: "#f8f9f8" }}
    >
      {/* Icon */}
      <div
        className="d-flex justify-content-center align-items-center mb-4"
        style={{
          width: "80px",
          height: "80px",
          borderRadius: "50%",
          backgroundColor: "#d1e7dd",
        }}
      >
        <FaCheck size={40} color="#0f5132" />
      </div>

      {/* Thank You Message */}
      <h2 className="fw-bold mb-2" style={{ color: "#212529" }}>
        Thank you!
      </h2>
      <p className="text-muted mb-4">
        Your order was successfully completed.
      </p>

      {/* Back to Shop Button */}
      <button
        onClick={() => navigate("/home")}
        className="btn btn-dark px-4 py-2 rounded-pill fw-semibold"
      >
        Back to shop
      </button>
    </div>
    </>
  );
};

export default OrderSuccess;
