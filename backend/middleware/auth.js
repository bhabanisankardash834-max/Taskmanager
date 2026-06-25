// ============================================================
// middleware/auth.js - JWT Authentication Middleware
// This middleware protects routes by verifying the JWT token.
// Any route that requires login must use this middleware.
// ============================================================

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  // -------------------------------------------------------
  // STEP 1: Extract token from the Authorization header
  // Expected format: "Authorization: Bearer <token>"
  // -------------------------------------------------------
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    // Split "Bearer <token>" and grab just the token part
    token = req.headers.authorization.split(" ")[1];
  }

  // If no token found, deny access
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided.",
    });
  }

  try {
    // -------------------------------------------------------
    // STEP 2: Verify the token using the secret key
    // jwt.verify() decodes the token and checks its validity
    // It throws an error if the token is expired or invalid
    // -------------------------------------------------------
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // -------------------------------------------------------
    // STEP 3: Attach the user to the request object
    // This makes req.user available in all protected routes
    // We exclude the password field for security
    // -------------------------------------------------------
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Token may be invalid.",
      });
    }

    // Token is valid, proceed to the actual route handler
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please log in again.",
    });
  }
};

module.exports = protect;
