import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("profile");
  const [userData, setUserData] = useState({});
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [address, setAddress] = useState("");
  const [isShow, setIsShow] = useState(true);
  const [isAddress, setIsAddress] = useState(true);
  const navigate = useNavigate()
  const loginUrl = "http://localhost:3000/login";
  const url = "http://localhost:3000/currentUser";
  const currentUserDetailUrl = "http://localhost:3000/currentUserDetail";
  const userDetailUrl = "http://localhost:3000/userOrderDetail";

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    const userResp = await fetch(userDetailUrl);
    const currentUser = await userResp.json();

    if (!currentUser) {
      alert("No user logged in");
      return;
    }

    const resp = await fetch(currentUserDetailUrl);
    const response = await resp.json();
    const loggedInUser = currentUser.find((x) => x.id === response.id);
    setFullName(response.fullName);
    setEmail(response.email);
    setPhoneNo(response.mobileNo);
    setAddress(response.address);
    setUserData(loggedInUser);
  }

  function editProfile() {
    setIsShow(false);
  }

  function editAddress() {
    setIsAddress(false);
  }

  async function commonFunction() {
    const resp = await fetch(currentUserDetailUrl);
    const response = await resp.json();

    const newResp = {
      ...response,
      fullName: fullName,
      email: email,
      mobileNo: phoneNo,
      address: address,
    };

    await fetch(currentUserDetailUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newResp),
    });

    const resp1 = await fetch(url);
    const response1 = await resp1.json();

    const newdata = response1.find((x) => x.id === response.id);
    const updatedCurrentUser = {
      ...newdata,
      fullName: fullName,
      email: email,
      mobileNo: phoneNo,
      address: address,
    };
    await fetch(url + "/" + newdata.id, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedCurrentUser),
    });

    const resp2 = await fetch(loginUrl);
    const response2 = await resp2.json();

    const upadteLoginData = response2.find((x) => x.id === response.id);
    const updatedLogin = {
      ...upadteLoginData,
      fullName: fullName,
      email: email,
      mobileNo: phoneNo,
      address: address,
    };
    await fetch(loginUrl + "/" + upadteLoginData.id, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedLogin),
    });
  }

  async function save() {
    await commonFunction();
    setIsShow(true);
  }

  async function saveAddress() {
    await commonFunction();
    setIsAddress(true);
  }
  
  async function logOut() {
    const resp = await fetch("http://localhost:3000/currentUserDetail", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const data = await resp.json();
    console.log(data);
    navigate("/");
  }

  const user = {
    fullName: fullName,
    email: email,
    phone: phoneNo,
    address: address,
    joinedDate: "January 2024",
    totalOrders: userData?.totalOrder,
    totalSpent: userData?.totalSpent,
  };

  return (
    <div className="container py-4">
      <div className="card shadow-lg mb-4">
        <div className="bg-dark" style={{ height: "140px" }}></div>

        <div className="card-body text-center position-relative">
          <div
            className="rounded-circle bg-primary text-white fw-bold fs-1 d-flex justify-content-center align-items-center mx-auto shadow"
            style={{
              width: "110px",
              height: "110px",
              marginTop: "-70px",
            }}
          >
            {user.fullName}
          </div>

          {isShow ? (
            <h2 className="fw-bold mt-3">{user.fullName}</h2>
          ) : (
            <input
              type="text"
              placeholder="Enter Name"
              className="border rounded p-1"
              value={user.fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          )}

          <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 text-muted small mt-2">
            {isShow ? (
              <div>
                <i className="bi bi-envelope"></i> {user.email}
              </div>
            ) : (
              <div>
                <input
                  type="text"
                  placeholder="Enter Email"
                  className="border rounded p-1"
                  value={user.email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            )}
            {isShow ? (
              <div>
                <i className="bi bi-telephone"></i> {user.phone}
              </div>
            ) : (
              <div>
                <input
                  type="text"
                  placeholder="Enter Mobile Number"
                  className="border rounded p-1"
                  value={user.phone}
                  onChange={(e) => setPhoneNo(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* <p className="text-muted mt-2">
            <i className="bi bi-calendar"></i> Member since {user.joinedDate}
          </p> */}

          {isShow ? (
            <button className="btn btn-dark mt-3 px-4" onClick={editProfile}>
              <i className="bi bi-gear me-2"></i>Edit Profile
            </button>
          ) : (
            <button className="btn btn-dark mt-3 px-4" onClick={save}>
              <i className="bi bi-save me-2"></i>Save Profile
            </button>
          )}
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <div className="d-flex justify-content-between">
              <div className="bg-light p-3 rounded">
                <i className="bi bi-bag fs-4 text-primary"></i>
              </div>
              <i className="bi bi-box-seam text-secondary fs-2"></i>
            </div>
            <h3 className="fw-bold mt-3">{user.totalOrders}</h3>
            <p className="text-muted small">Total Orders</p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <div className="d-flex justify-content-between">
              <div className="bg-light p-3 rounded">
                <i className="bi bi-credit-card fs-4 text-success"></i>
              </div>
              <div className="text-success fw-bold fs-3">$</div>
            </div>
            <h3 className="fw-bold mt-3">${user.totalSpent?.toFixed(2)}</h3>
            <p className="text-muted small">Total Spent</p>
          </div>
        </div>

        {/* <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <div className="d-flex justify-content-between">
              <div className="bg-light p-3 rounded">
                <i className="bi bi-heart fs-4 text-danger"></i>
              </div>
              <i className="bi bi-heart-fill text-danger fs-2"></i>
            </div>
            <h3 className="fw-bold mt-3">12</h3>
            <p className="text-muted small">Wishlist Items</p>
          </div>
        </div> */}
      </div>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "profile" && "active"}`}
            onClick={() => setActiveTab("profile")}
          >
            <i className="bi bi-person"></i> Profile Info
          </button>
        </li>

        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "orders" && "active"}`}
            onClick={() => setActiveTab("orders")}
          >
            <i className="bi bi-bag"></i> Order History
          </button>
        </li>

        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "address" && "active"}`}
            onClick={() => setActiveTab("address")}
          >
            <i className="bi bi-geo-alt"></i> Addresses
          </button>
        </li>
      </ul>

      <div className="card p-4 shadow-sm">
        {activeTab === "profile" && (
          <div className="row g-3">
            <div className="col-md-6">
              <div className="border rounded p-3 bg-light">
                <p className="text-muted small">Full Name</p>
                <p className="fw-semibold">{user.fullName}</p>
              </div>
            </div>

            <div className="col-md-6">
              <div className="border rounded p-3 bg-light">
                <p className="text-muted small">Email</p>
                <p className="fw-semibold">{user.email}</p>
              </div>
            </div>

            <div className="col-md-6">
              <div className="border rounded p-3 bg-light">
                <p className="text-muted small">Phone</p>
                <p className="fw-semibold">{user.phone}</p>
              </div>
            </div>

            <div className="col-md-6">
              <div className="border rounded p-3 bg-light">
                <p className="text-muted small">Address</p>
                <p className="fw-semibold">{user.address}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="row g-3">
            {userData.productDetail.map((order) => (
              <div className="col-12" key={order.orderNumber}>
                <div className="border rounded p-3 shadow-sm">
                  <h5 className="fw-bold">Order #{order.orderNumber}</h5>
                  <p className="text-muted small">
                    <i className="bi bi-calendar"></i> {order.orderDate}
                  </p>
                  <hr />
                  <div className="d-flex justify-content-between">
                    <p className="text-muted">{order.totalItems} items</p>
                    <p className="fw-bold">${order.total.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "address" && (
          <div className="row g-3">
            <div className="col-12">
              <div className="border rounded p-3 bg-light position-relative">
                <span
                  className="badge bg-dark position-absolute"
                  style={{ top: "10px", right: "10px" }}
                >
                  DEFAULT
                </span>
                <h5 className="fw-bold">
                  <i className="bi bi-house-door"></i> Home
                </h5>
                {isAddress ? (
                  <p className="text-muted mt-2">{user.address}</p>
                ) : (
                  <textarea
                    name="address"
                    className="form-control border rounded w-100"
                    rows={3}
                    placeholder="Enter Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  ></textarea>
                )}
              </div>
            </div>

            {isAddress ? (
              <button
                className="btn btn-outline-secondary w-100 mt-2"
                onClick={editAddress}
              >
                Edit Address
              </button>
            ) : (
              <button
                className="btn btn-outline-secondary w-100 mt-2"
                onClick={saveAddress}
              >
                Save Address
              </button>
            )}
          </div>
        )}
      </div>

      <div className="text-center mt-4">
        <button className="btn btn-danger px-4" onClick={logOut}>
          <i className="bi bi-box-arrow-right me-2"></i>Logout
        </button>
      </div>
    </div>
  );
}
