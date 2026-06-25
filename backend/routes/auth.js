// ============================================================
// routes/auth.js - Authentication Routes
// POST /api/auth/register - Create a new user account
// POST /api/auth/login    - Log in and get a JWT token
// GET  /api/auth/me       - Get current logged-in user
// ============================================================

const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const protect = require("../middleware/auth");
const { validateRegister, validateLogin } = require("../middleware/validate");

const router = express.Router();

// -------------------------------------------------------
// HELPER: Generate JWT Token
// Creates a signed token with the user's ID as payload
// -------------------------------------------------------
const generateToken = (id) => {
  return jwt.sign(
    { id }, // Payload: store user ID in the token
    process.env.JWT_SECRET, // Secret key to sign the token
    { expiresIn: process.env.JWT_EXPIRE || "7d" } // Token expires in 7 days
  );
};

// -------------------------------------------------------
// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public (no token needed)
// -------------------------------------------------------
router.post("/register", validateRegister, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // Create the new user (password gets hashed via pre-save hook in model)
    const user = await User.create({ name, email, password });

    // Generate JWT token for the new user
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error); // Pass error to global error handler
  }
});

// -------------------------------------------------------
// @route   POST /api/auth/login
// @desc    Login user and return JWT token
// @access  Public
// -------------------------------------------------------
router.post("/login", validateLogin, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email, and also select the password field
    // (password has select:false in the model, so we explicitly include it)
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare entered password with hashed password in DB
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Credentials are valid, generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
});

// -------------------------------------------------------
// @route   GET /api/auth/me
// @desc    Get currently logged-in user's profile
// @access  Private (requires token)
// -------------------------------------------------------
router.get("/me", protect, async (req, res) => {
  // req.user is set by the protect middleware
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
});

module.exports = router;
