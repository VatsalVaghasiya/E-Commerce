import React, { useEffect, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { setCount } from "../redux/cart/cartSlice";
import {
  FaShoppingCart,
  FaHome,
  FaUser,
  FaBars,
  FaTimes,
  FaStore,
} from "react-icons/fa";
import "./Header.css";
import { useDispatch, useSelector } from "react-redux";
import { setUserName } from "../features/userName/userNameSlice";

const Header = () => {
  const count = useSelector((state) => state.cart.value);
  const userName = useSelector((state) => state.userName.value);
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getData();
    loginData();
  }, []);

  async function getData() {
      const userResp = await fetch("http://localhost:3000/currentUserDetail");
      const currentUser = await userResp.json();

      if (!currentUser) {
        console.log("No user logged in");
        return;
      }

      const allUsersResp = await fetch("http://localhost:3000/currentUser");
      const users = await allUsersResp.json();
      const loggedInUser = users.find((u) => u.id === currentUser.id);

      console.log(loggedInUser);
      
      if (loggedInUser) {
        const addedItems = loggedInUser.products;
        dispatch(setCount(addedItems.length));
      }
    }
  
  async function loginData() {
    const resp = await fetch("http://localhost:3000/currentUserDetail");
    const response = await resp.json();
    console.log(response);
    if (response.fullName) {
      dispatch(setUserName(response.fullName));
    }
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

  return (
    <header className="navbar">
      <div className="nav-container col-12 row">
        <div className="nav-logo col-6">
          <FaStore className="store-icon" />
          <h2 className="mt-2">
            <Link to="/home" className="text-decoration-none text-white">
              ShopEase
            </Link>
          </h2>
        </div>

        <div className="nav-right col-6 justify-content-end">
          <div className="menu-icon" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FaTimes /> : <FaBars />}
          </div>

          <ul className={menuOpen ? "nav-links active" : "nav-links"}>
            <li>
              <h5 className="mt-2">{userName}</h5>
            </li>
            <li
              className="user-menu"
              onClick={() => setOpen((prev) => !prev)}
              onMouseEnter={() => setOpen(true)}
              onMouseLeave={() => setOpen(false)}
            >
              <FaUser className="icon" />

              <div className={`dropdown ${open ? "show" : ""}`}>
                <NavLink to="/profile" className="dropdown-item text-dark">
                  Profile
                </NavLink>
                <button className="dropdown-item logout-btn" onClick={logOut}>
                  Logout
                </button>
              </div>
            </li>

            <li onClick={() => setMenuOpen(false)}>
              <NavLink to="/cart">
                <FaShoppingCart className="icon" /> ({count})
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
};

export default Header;
