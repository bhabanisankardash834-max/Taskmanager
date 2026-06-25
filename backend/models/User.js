// ============================================================
// models/User.js - Mongoose Schema for User
// Defines the structure of a user document in MongoDB.
// Includes password hashing before saving.
// ============================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    // User's full name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    // User's email - must be unique across the collection
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // Ensures no two users share the same email
      lowercase: true, // Store emails in lowercase for consistency
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
      ],
    },

    // Hashed password - NEVER store plain text passwords
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // By default, don't return password in queries
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// -------------------------------------------------------
// PRE-SAVE HOOK: Hash password before saving to database
// This runs automatically before every .save() call
// -------------------------------------------------------
UserSchema.pre("save", async function (next) {
  // Only hash the password if it was modified (or is new)
  if (!this.isModified("password")) {
    return next();
  }

  // Generate a salt (random data added to password before hashing)
  // Salt rounds = 10 is a good balance of security vs performance
  const salt = await bcrypt.genSalt(10);

  // Hash the password with the salt
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// -------------------------------------------------------
// INSTANCE METHOD: Compare entered password with hashed one
// Used during login to verify credentials
// -------------------------------------------------------
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);
