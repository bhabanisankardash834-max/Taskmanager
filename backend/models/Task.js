// ============================================================
// models/Task.js - Mongoose Schema for Task
// Defines structure of a task document.
// Each task belongs to a specific user (via userId reference).
// ============================================================

const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema(
  {
    // Reference to the user who owns this task
    // This is how we enforce "users can only see their own tasks"
    userId: {
      type: mongoose.Schema.Types.ObjectId, // MongoDB ObjectId type
      ref: "User", // References the User model
      required: true,
    },

    // Task title - required field
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    // Optional task description
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },

    // Priority level with predefined options
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"], // Only these 3 values allowed
      default: "Medium",
    },

    // Optional due date
    dueDate: {
      type: Date,
      default: null,
    },

    // Whether the task is done or not
    completed: {
      type: Boolean,
      default: false, // New tasks start as pending
    },
  },
  {
    timestamps: true, // Auto-adds createdAt and updatedAt
  }
);

// -------------------------------------------------------
// INDEX: Speed up queries filtered by userId
// Since we always filter tasks by userId, an index helps
// -------------------------------------------------------
TaskSchema.index({ userId: 1 });

module.exports = mongoose.model("Task", TaskSchema);
