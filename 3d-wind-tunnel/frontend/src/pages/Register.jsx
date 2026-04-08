import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";

const Register = ({ onLogin }) => {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.name || form.name.trim().length < 2) errs.name = "Name must be at least 2 characters.";
    if (!form.email) errs.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Enter a valid email.";
    if (!form.password || form.password.length < 6) errs.password = "Password must be at least 6 characters.";
    if (form.password !== form.confirm) errs.confirm = "Passwords do not match.";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setErrors({}); setApiErr(""); setLoading(true);
    try {
      const { data } = await registerUser({ name: form.name, email: form.email, password: form.password });
      onLogin(data.token, data.user);
      navigate("/dashboard");
    } catch (err) {
      setApiErr(err.response?.data?.message || "Registration failed.");
    } finally { setLoading(false); }
  };

  const field = (key, type, label, placeholder) => (
    <div className="mb-3">
      <label className="form-label fw-semibold">{label}</label>
      <input type={type} className={`form-control ${errors[key] ? "is-invalid" : ""}`}
        placeholder={placeholder}
        value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
      {errors[key] && <div className="invalid-feedback">{errors[key]}</div>}
    </div>
  );

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark">
      <div className="card shadow-lg border-0" style={{ width: "100%", maxWidth: 440 }}>
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <span style={{ fontSize: 48 }}>🌬️</span>
            <h2 className="fw-bold mt-2">Create Account</h2>
            <p className="text-muted">Join the Wind Tunnel Simulator</p>
          </div>
          {apiErr && <div className="alert alert-danger py-2">{apiErr}</div>}
          <form onSubmit={handleSubmit} noValidate>
            {field("name", "text", "Full Name", "John Doe")}
            {field("email", "email", "Email Address", "you@example.com")}
            {field("password", "password", "Password", "Min. 6 characters")}
            {field("confirm", "password", "Confirm Password", "Repeat password")}
            <button type="submit" className="btn btn-success w-100 py-2 fw-semibold mt-2" disabled={loading}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2" />Creating...</> : "Create Account"}
            </button>
          </form>
          <hr className="my-4" />
          <p className="text-center mb-0">
            Already have an account? <Link to="/login" className="text-primary fw-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
