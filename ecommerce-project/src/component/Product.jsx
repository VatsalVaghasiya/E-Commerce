import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { increment } from "../redux/cart/cartSlice";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

const Product = ({ product }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [productAdd, setProductAdd] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const url = "http://localhost:3000/products";

  useEffect(() => {
    async function checkIfInCart() {
      setIsLoading(true);
      try {
        const [userResp, allUsersResp] = await Promise.all([
          fetch("http://localhost:3000/currentUserDetail"),
          fetch("http://localhost:3000/currentUser"),
        ]);

        const currentUser = await userResp.json();
        const users = await allUsersResp.json();

        if (!currentUser) {
          setIsLoading(false);
          return;
        }

        const user = users.find((u) => u.id === currentUser.id);

        const isInCart = user?.products?.some(
          (p) => p.id === product.id && p.isAdd === true
        );

        setProductAdd(isInCart);
      } catch (error) {
        console.error("Error checking cart:", error);
      } finally {
        setIsLoading(false);
      }
    }

    checkIfInCart();
  }, [product.id]);

  function goToCart() {
    navigate("/cart");
  }

  async function handleCheck() {
    dispatch(increment());
    await addProductToUser(product);
    setProductAdd(true);
  }

  function productDetail(id) {
    navigate("/productdetail/" + id);
  }

  async function addProductToUser(product) {
    const userResp = await fetch("http://localhost:3000/currentUserDetail");
    const currentUser = await userResp.json();

    if (!currentUser) {
      console.log("Not authenticated!");
      return;
    }

    const allUsersResp = await fetch("http://localhost:3000/currentUser");
    const users = await allUsersResp.json();
    const userIndex = users.findIndex((user) => user.id === currentUser.id);

    const updatedProduct = {
      ...product,
      isAdd: true,
      quantity: 1,
    };

    if (userIndex !== -1) {
      if (!users[userIndex].products) {
        users[userIndex].products = [];
      }

      const existingProductIndex = users[userIndex].products.findIndex(
        (p) => p.id === product.id
      );

      if (existingProductIndex !== -1) {
        users[userIndex].products[existingProductIndex] = updatedProduct;
      } else {
        users[userIndex].products.push(updatedProduct);
      }

      const resp = await fetch(
        `http://localhost:3000/currentUser/${users[userIndex].id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(users[userIndex]),
        }
      );

      const updatedData = await resp.json();
      console.log(updatedData);
      return updatedData;
    } else {
      const newUser = {
        ...currentUser,
        products: [updatedProduct],
      };
      const resp = await fetch("http://localhost:3000/currentUser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      });
      const updatedData = await resp.json();
      console.log(updatedData);
    }
  }

  async function buyNow(product) {
    const userResp = await fetch("http://localhost:3000/currentUserDetail");
    const currentUser = await userResp.json();

    if (!currentUser) {
      console.log("Not authenticated!");
      return;
    }

    const updatedProduct = {
      ...product,
      quantity: 1,
    };

    const buyNowObject = {
      ...currentUser,
      products: updatedProduct,
    };

    const resp = await fetch("http://localhost:3000/buyNowDetail", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buyNowObject),
    });
    const updatedData = await resp.json();

    navigate("/checkout", { state: { updatedData } });
  }

  return (
    <div className="product-card bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
      <div
        className="w-full h-40 overflow-hidden rounded-t-lg cursor-pointer  flex flex-col items-center text-center"
        onClick={() => productDetail(product.id)}
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>
      {/* <div className="row">
        <div className="col-10"></div>

        <div className="col-2 d-flex justify-content-end">
          <svg
            onClick={toggleWishlist}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className={`cursor-pointer transition ${
              isWishlisted
                ? "text-red-500 fill-red-500"
                : "text-gray-700 fill-none"
            }`}
          >
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 
     5.42 4.42 3 7.5 3c1.74 0 3.41 1 4.5 2.09C13.09 
     4 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 
     3.78-3.4 6.86-8.55 11.54L12 21.35z"
              stroke={isWishlisted ? "red" : "#555"}
              strokeWidth="1.5"
              fill={isWishlisted ? "red" : "transparent"}
            />
          </svg>
        </div>
      </div> */}

      <h3
        className="text-md font-semibold mb-1 cursor-pointer  flex flex-col items-center text-center"
        onClick={() => productDetail(product.id)}
      >
        {product.name}
      </h3>
      <p
        className="text-lg font-bold mb-4 cursor-pointer  flex flex-col items-center text-center"
        onClick={() => productDetail(product.id)}
      >
        ${product.price.toFixed(2)}
      </p>

      <div className="d-flex justify-content-center gap-2 px-3 py-2">
        {!productAdd ? (
          <button
            onClick={handleCheck}
            className="btn btn-outline-dark flex-grow-1"
          >
            Add to Cart
          </button>
        ) : (
          <button
            onClick={goToCart}
            className="btn btn-outline-warning flex-grow-1"
          >
            Go to Cart
          </button>
        )}
        <button
          onClick={() => buyNow(product)}
          className="btn btn-outline-primary flex-grow-1"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
};

export default Product;
