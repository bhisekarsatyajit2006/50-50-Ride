const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

/**
 * =========================
 * Middleware
 * =========================
 */

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS (Expo / Mobile / Browser safe for dev)
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/**
 * =========================
 * Routes
 * =========================
 */

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Amravati Ride Sharing API",
  });
});

// API routes (NO global auth here)
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/rides", require("./routes/rides"));
app.use("/api/requests", require("./routes/requests"));

/**
 * =========================
 * Error Handling
 * =========================
 */

// Central error handler
app.use((err, req, res, next) => {
  console.error("ERROR:", err.message);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Server Error",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

/**
 * =========================
 * Server
 * =========================
 */

const PORT = process.env.PORT || 5000;

// IMPORTANT: bind to 0.0.0.0 for mobile devices
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;
