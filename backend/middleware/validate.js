// ============================================================
// middleware/validate.js - Input Validation Middleware
// Uses express-validator to validate request bodies.
// Prevents invalid data from reaching the database.
// ============================================================

const { body, validationResult } = require("express-validator");

// -------------------------------------------------------
// Helper: Check results and send errors if any
// This is called at the end of every validation chain
// -------------------------------------------------------
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg, // Return the first error message
      errors: errors.array(),
    });
  }
  next();
};

// -------------------------------------------------------
// REGISTER Validation Rules
// -------------------------------------------------------
const validateRegister = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 50 })
    .withMessage("Name cannot exceed 50 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email"),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),

  handleValidationErrors,
];

// -------------------------------------------------------
// LOGIN Validation Rules
// -------------------------------------------------------
const validateLogin = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email"),

  body("password").notEmpty().withMessage("Password is required"),

  handleValidationErrors,
];

// -------------------------------------------------------
// TASK Validation Rules
// -------------------------------------------------------
const validateTask = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Task title is required")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters"),

  body("description")
    .optional()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),

  body("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Priority must be Low, Medium, or High"),

  body("dueDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Please provide a valid date"),

  handleValidationErrors,
];

module.exports = { validateRegister, validateLogin, validateTask };
