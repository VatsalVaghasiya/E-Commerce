import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { increment } from "../redux/cart/cartSlice";
import Header from "./Header";


const ProductDetail = () => {
  const { id } = useParams(); // This is the product ID
const [productData, setProductData] = useState();
const dispatch = useDispatch();

useEffect(() => {
  getData();
}, []);

const getData = async () => {
  const data = await getCurrentUserAndUsers();
  if (!data) return;
  
  const { users, userIndex } = data;
  
  // Find the product in user's products array
  const productIndex = findProductInUser(users, userIndex, id);
  
  if (productIndex !== -1) {
    // Product found in user's cart
    setProductData(users[userIndex].products[productIndex]);
  } else {
    // Product not in cart, fetch from products endpoint
    const resp = await fetch(`http://localhost:3000/products/${id}`);
    let response = await resp.json();
    setProductData(response);
  }
};

// Common function to get current user and all users
async function getCurrentUserAndUsers() {
  const userResp = await fetch('http://localhost:3000/currentUserDetail');
  const currentUser = await userResp.json();
  
  if (!currentUser) {
    console.log("Not authenticated!");
    return null;
  }
  
  const allUsersResp = await fetch('http://localhost:3000/currentUser');
  const users = await allUsersResp.json();
  
  const userIndex = users.findIndex(user => user.id === currentUser.id);
  
  return { currentUser, users, userIndex };
}

// Common function to update user in database
async function updateUserInDB(userId, userData) {
  await fetch(`http://localhost:3000/currentUser/${userId}`, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });
}

// Common function to find product in user's products
function findProductInUser(users, userIndex, productId) {
  if (userIndex !== -1 && users[userIndex].products) {
    const productIndex = users[userIndex].products.findIndex(
      product => product.id === productId
    );
    return productIndex;
  }
  return -1;
}

async function handleCheck() {
  const data = await getCurrentUserAndUsers();
  if (!data) return;
  
  const { currentUser, users, userIndex } = data;
  
  // Create updated product
  const updatedProduct = {
    ...productData,
    isAdd: true,
    quantity: 1
  };
  
  if (userIndex !== -1) {
    // User exists
    if (!users[userIndex].products) {
      users[userIndex].products = []
    }
    
    // Add the product
    users[userIndex].products.push(updatedProduct);
    
    // Update this specific user
    await updateUserInDB(users[userIndex].id, users[userIndex]);
    
  } else {
    // User doesn't exist, create new user
    const newUser = {
      ...currentUser,
      products: [updatedProduct]
    };
    
    await fetch('http://localhost:3000/currentUser', {
      method: 'POST',
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newUser),
    });
  }
  
  // Update product's isAdd status in products list
  await fetch(`http://localhost:3000/products/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isAdd: true }),
  });
  
  // Update local state
  setProductData(updatedProduct);
  dispatch(increment());
}

async function reduceQuantity(quantity) {
  if (quantity === 1) {
    // Remove product if quantity is 1
    await removeProduct();
    return;
  }
  
  const data = await getCurrentUserAndUsers();
  if (!data) return;
  
  const { users, userIndex } = data;
  
  const productIndex = findProductInUser(users, userIndex, id);
  
  if (productIndex !== -1) {
    users[userIndex].products[productIndex].quantity -= 1;
    
    // Update the user
    await updateUserInDB(users[userIndex].id, users[userIndex]);
    
    // Update local state
    setProductData(users[userIndex].products[productIndex]);
  }
}

async function increaseQuantity() {
  const data = await getCurrentUserAndUsers();
  if (!data) return;
  
  const { users, userIndex } = data;
  
  const productIndex = findProductInUser(users, userIndex, id);
  
  if (productIndex !== -1) {
    users[userIndex].products[productIndex].quantity += 1;
    await updateUserInDB(users[userIndex].id, users[userIndex]);
    setProductData(users[userIndex].products[productIndex]);
  }
}


  return (
    <>
    <Header />
    <div className="col-12 row justify-content-center">
      {productData && (
        <div className="col-6">
          <img
            src={productData.image}
            alt={productData.name}
            className="w-full h-full"
            style={{
              width: "80%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              borderRadius: "8px",
              margin: "30px",
            }}
          />
        </div>
      )}
      <div className="col-12 col-md-6 p-4 d-flex flex-column justify-content-center mt-3">
        <h2 className="fw-semibold mb-3">{productData?.name}</h2>
        <p className="text-muted mb-2">${productData?.price?.toFixed(2)}</p>
        <p className="text-secondary mb-4">{productData?.description}</p>
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-4 d-flex justify-content-center justify-content-md-start align-items-center">
            <button className="btn border rounded me-2" onClick={() => reduceQuantity(productData.quantity)}>-</button>
            <span className="mx-2">{productData?.quantity}</span>
            <button className="btn border rounded ms-2" onClick={()=> increaseQuantity(productData.quantity)}>+</button>
          </div>

          <div className="col-12 col-md-6 d-flex justify-content-center justify-content-md-start">
            {productData?.isAdd === true ? (
              <Link
                className="btn btn-outline-warning fw-semibold w-75 w-md-50"
                to="/cart"
              >
                Go to Cart
              </Link>
            ) : (
              <button
                className="btn btn-outline-dark fw-semibold w-75 w-md-50"
                onClick={handleCheck}
              >
                Add to Cart
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default ProductDetail;
