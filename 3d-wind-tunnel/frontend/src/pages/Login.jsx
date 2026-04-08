import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";

const Login = ({ onLogin }) => {
  const [form,   setForm]   = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.email)    errs.email    = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Enter a valid email.";
    if (!form.password) errs.password = "Password is required.";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setErrors({}); setApiErr(""); setLoading(true);
    try {
      const { data } = await loginUser(form);
      onLogin(data.token, data.user);
      navigate("/dashboard");
    } catch (err) {
      setApiErr(err.response?.data?.message || "Login failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark">
      <div className="card shadow-lg border-0" style={{ width: "100%", maxWidth: 420 }}>
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <span style={{ fontSize: 48 }}>🌬️</span>
            <h2 className="fw-bold mt-2">Wind Tunnel</h2>
            <p className="text-muted">Sign in to your account</p>
          </div>
          {apiErr && <div className="alert alert-danger py-2">{apiErr}</div>}
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label fw-semibold">Email Address</label>
              <input type="email" className={`form-control ${errors.email ? "is-invalid" : ""}`}
                placeholder="you@example.com"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold">Password</label>
              <input type="password" className={`form-control ${errors.password ? "is-invalid" : ""}`}
                placeholder="••••••••"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              {errors.password && <div className="invalid-feedback">{errors.password}</div>}
            </div>
            <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold" disabled={loading}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2"/>Signing in...</> : "Sign In"}
            </button>
          </form>
          <hr className="my-4"/>
          <p className="text-center mb-0">
            No account? <Link to="/register" className="text-primary fw-semibold">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
