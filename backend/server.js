// ============================================================
// server.js - Main Entry Point for the Task Manager Backend
// This file sets up Express, connects to MongoDB, and mounts
// all the route handlers.
// ============================================================

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

// Load environment variables from .env file
dotenv.config();

// Import route files
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

// Import centralized error handler middleware
const errorHandler = require("./middleware/errorHandler");

// Initialize Express app
const app = express();

// -------------------------------------------------------
// MIDDLEWARE SETUP
// -------------------------------------------------------

// Enable CORS so the React frontend (different port) can talk to this API
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// -------------------------------------------------------
// ROUTES
// -------------------------------------------------------

// Health check route - useful for deployment platforms
app.get("/", (req, res) => {
  res.json({ message: "Task Manager API is running!" });
});

// Mount auth routes at /api/auth (register, login)
app.use("/api/auth", authRoutes);

// Mount task routes at /api/tasks (protected CRUD routes)
app.use("/api/tasks", taskRoutes);

// -------------------------------------------------------
// GLOBAL ERROR HANDLER (must be after routes)
// -------------------------------------------------------
app.use(errorHandler);

// -------------------------------------------------------
// DATABASE CONNECTION & SERVER START
// -------------------------------------------------------

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected Successfully");
    // Start the server only after DB connection is established
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Failed:", err.message);
    process.exit(1); // Exit process if DB connection fails
  });
