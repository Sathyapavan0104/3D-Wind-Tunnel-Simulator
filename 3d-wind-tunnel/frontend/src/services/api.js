import axios from "axios";

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api" });

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("wt_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const registerUser  = (data) => API.post("/auth/register", data);
export const loginUser     = (data) => API.post("/auth/login", data);
export const getMe         = ()     => API.get("/auth/me");

// Models
export const uploadModel   = (formData) => API.post("/models/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const getModels     = ()          => API.get("/models");
export const deleteModel   = (id)        => API.delete(`/models/${id}`);

// Simulations
export const runSimulation       = (data) => API.post("/simulations/run", data);
export const getSimulationHistory = ()    => API.get("/simulations/history");
export const getSimulationById   = (id)  => API.get(`/simulations/${id}`);
export const deleteSimulation    = (id)  => API.delete(`/simulations/${id}`);

export default API;
