// ============================================================
// middleware/errorHandler.js - Global Error Handler
// Catches all errors thrown in routes and returns a clean
// JSON response. This avoids repeating try/catch everywhere.
// ============================================================

const errorHandler = (err, req, res, next) => {
  // Log error to console for debugging
  console.error("❌ Error:", err.message);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // -------------------------------------------------------
  // Handle specific Mongoose/MongoDB error types
  // -------------------------------------------------------

  // Mongoose Duplicate Key Error (e.g., email already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    statusCode = 400;
  }

  // Mongoose Validation Error (e.g., required fields missing)
  if (err.name === "ValidationError") {
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    statusCode = 400;
  }

  // Mongoose Bad ObjectId (e.g., invalid task ID in URL)
  if (err.name === "CastError") {
    message = `Invalid ${err.path}: ${err.value}`;
    statusCode = 400;
  }

  // JWT Errors
  if (err.name === "JsonWebTokenError") {
    message = "Invalid token";
    statusCode = 401;
  }

  if (err.name === "TokenExpiredError") {
    message = "Token expired, please log in again";
    statusCode = 401;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
