import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login     from "./pages/Login";
import Register  from "./pages/Register";
import Dashboard from "./pages/Dashboard";

const App = () => {
const safeParseUser = () => {
    try {
      const userStr = localStorage.getItem("wt_user");
      if (!userStr || userStr === "undefined") return null;
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  };

  const [token, setToken] = useState(localStorage.getItem("wt_token") || null);
  const [user,  setUser]  = useState(safeParseUser());

  const handleLogin = (newToken, userData) => {
    localStorage.setItem("wt_token", newToken);
    localStorage.setItem("wt_user",  JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("wt_token");
    localStorage.removeItem("wt_user");
    setToken(null);
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route path="/login"    element={<Login    onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onLogin={handleLogin} />} />
        <Route path="/dashboard" element={
          token
            ? <Dashboard user={user} token={token} onLogout={handleLogout} />
            : <Navigate to="/login" />
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
