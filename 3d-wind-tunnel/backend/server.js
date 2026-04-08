/**
 * server.js - Entry point for 3D Wind Tunnel Backend
 */
const express = require("express");
const cors    = require("cors");
const dotenv  = require("dotenv");
const path    = require("path");
const connectDB         = require("./config/db");
const authRoutes        = require("./routes/auth.routes");
const modelRoutes       = require("./routes/model.routes");
const simulationRoutes  = require("./routes/simulation.routes");
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

dotenv.config();
connectDB();

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static uploads ────────────────────────────────────────────────────────────
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth",        authRoutes);
app.use("/api/models",      modelRoutes);
app.use("/api/simulations", simulationRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => res.json({ status: "OK", timestamp: new Date() }));

// ── Error handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[Server] Running in ${process.env.NODE_ENV} mode`);
  console.log(`[Server] Listening on http://localhost:${PORT}`);
});
