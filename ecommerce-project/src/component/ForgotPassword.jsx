import React, { useState } from 'react'
import { Mail, Lock, ArrowLeft } from "lucide-react";
import { useNavigate, useParams, Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const {id} = useParams()
  const navigate = useNavigate()
  const url = "http://localhost:3000/login";

  async function handleResetPassword() {
    await fetch(url + "/" + id, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({password: newPassword, confirmPassword: confirmNewPassword})
    })
    navigate('/')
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
            <Lock size={30} />
          </div>
        </div>
        <h3 className="fw-bold mb-2">Reset Password</h3>
        <p className="text-muted small">
          Enter your new password to reset your account
        </p>
      </div>

      <form>
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label">New Password</label>
            <div className="position-relative">
              <Lock
                className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                size={18}
              />
              <input
                type="password"
                className="form-control ps-5"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="col-12">
            <label className="form-label">Confirm New Password</label>
            <div className="position-relative">
              <Lock
                className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                size={18}
              />
              <input
                type="password"
                className="form-control ps-5"
                placeholder="••••••••"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="col-12">
            <button
              type="button"
              className="btn btn-dark w-100 rounded-pill fw-semibold py-2 mt-2"
              onClick={handleResetPassword}
            >
              Reset Password
            </button>
          </div>
        </div>
      </form>

      {/* Back to Login */}
      <div className="text-center mt-4">
        <Link
          to='/'
          className="btn btn-link text-decoration-none p-0 text-dark"
        >
          <ArrowLeft size={16} className="me-1" />
          Back to Login
        </Link>
      </div>
    </div>

    {/* Footer */}
    <p className="text-center text-muted small mt-3">
      Remember your password?{" "}
      <button 
        onClick={() => setIsForgotPassword(false)}
        className="btn btn-link p-0 text-decoration-none fw-semibold"
      >
        Sign in here
      </button>
    </p>
  </div>
</div>
  )
}

export default ForgotPassword
