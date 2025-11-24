import React, { useState } from "react";
import { Mail, Lock, User, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setUserName } from "../features/userName/userNameSlice";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const loginUrl = "http://localhost:3000/login";
  const currentUserUrl = "http://localhost:3000/currentUser";

  async function handleCheck() {
    if (isLogin) {
      if (email === "" || password === "") {
        alert("Please fill all the details");
        return;
      }

      const resp = await fetch(loginUrl);
      const users = await resp.json();
      
      const userExists = users.find(
        (user) => user.email === email && user.password === password
      );

      if (userExists) {
        await fetch("http://localhost:3000/currentUserDetail", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userExists),
        });

        const currentUserResp = await fetch(currentUserUrl);
        const currentUsers = await currentUserResp.json();
        
        const existingUser = currentUsers.find(u => u.id === userExists.id);

        if (!existingUser) {
          await fetch(currentUserUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...userExists,
              products: []
            }),
          });
        }

        dispatch(setUserName(userExists.fullName));
        navigate("/home");
        setEmail("");
        setPassword("");
      } else {
        alert("Invalid credentials");
      }
    } else {
      if (email === "" || fullName === "") {
        alert("Please fill all the details");
        return;
      }
      if (password === "") {
        alert("Enter Password");
        return;
      }
      if (confirmPassword === "") {
        alert("Enter Confirm Password");
        return;
      }
      if (password !== confirmPassword) {
        alert("Confirm Password must be same as Password");
        return;
      }
      const newUser = {
        fullName: fullName,
        email: email,
        password: password,
        confirmPassword: confirmPassword,
      };

      const signupResp = await fetch(loginUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      });

      const createdUser = await signupResp.json();

      setIsLogin(true);
      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      
      alert("Account created successfully! Please login.");
    }
  }

  async function forgotPassword() {
    if (!email) {
      alert("Please enter your email address");
      return;
    }

    const resp = await fetch(loginUrl);
    const response = await resp.json();
    const userExists = response.find((user) => user.email === email);
    
    if (userExists) {
      navigate("/forgot-password/" + userExists.id);
    } else {
      alert("Email not found");
    }
  }

  return (
    <div
      className="container my-5 d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <div className="col-12 col-md-8 col-lg-5">
        <div className="border rounded-4 bg-white shadow-lg p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="d-flex justify-content-center align-items-center mb-3">
              <div className="bg-dark text-white rounded-circle p-3">
                <ShoppingBag size={30} />
              </div>
            </div>
            <h3 className="fw-bold mb-2">
              {isLogin ? "Welcome Back!" : "Create an Account"}
            </h3>
            <p className="text-muted small">
              {isLogin
                ? "Login to continue shopping with ShopEase"
                : "Sign up to start your shopping journey"}
            </p>
          </div>

          <form>
            <div className="row g-3">
              {!isLogin && (
                <div className="col-12">
                  <label className="form-label">Full Name</label>
                  <div className="position-relative">
                    <User
                      className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                      size={18}
                    />
                    <input
                      type="text"
                      className="form-control ps-5"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="col-12">
                <label className="form-label">Email Address</label>
                <div className="position-relative">
                  <Mail
                    className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                    size={18}
                  />
                  <input
                    type="email"
                    className="form-control ps-5"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="col-12">
                <label className="form-label">Password</label>
                <div className="position-relative">
                  <Lock
                    className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                    size={18}
                  />
                  <input
                    type="password"
                    className="form-control ps-5"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              {!isLogin && (
                <div className="col-12">
                  <label className="form-label">Confirm Password</label>
                  <div className="position-relative">
                    <Lock
                      className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                      size={18}
                    />
                    <input
                      type="password"
                      className="form-control ps-5"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              {isLogin && (
                <div className="col-12 text-end">
                  <button
                    type="button"
                    className="btn btn-link text-decoration-none p-0 text-dark small"
                    onClick={forgotPassword}
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              <div className="col-12">
                <button
                  type="button"
                  className="btn btn-dark w-100 rounded-pill fw-semibold py-2 mt-2"
                  onClick={handleCheck}
                >
                  {isLogin ? "Login" : "Sign Up"}
                </button>
              </div>
            </div>
          </form>

          {/* Toggle Form */}
          <div className="text-center mt-4">
            <p className="text-muted small mb-0">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="btn btn-link text-decoration-none p-0 text-dark fw-semibold"
              >
                {isLogin ? "Sign Up" : "Login"}
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-muted small mt-3">
          By continuing, you agree to our{" "}
          <button className="btn btn-link p-0 text-decoration-none">
            Terms of Service
          </button>{" "}
          and{" "}
          <button className="btn btn-link p-0 text-decoration-none">
            Privacy Policy
          </button>
          .
        </p>
      </div>
    </div>
  );
};

export default Login;