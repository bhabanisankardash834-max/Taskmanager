// ============================================================
// routes/tasks.js - Task CRUD Routes
// All routes here are PROTECTED (require JWT token)
// GET    /api/tasks          - Get all tasks (with filter/sort/search)
// POST   /api/tasks          - Create a new task
// GET    /api/tasks/stats    - Get task statistics
// GET    /api/tasks/:id      - Get a single task
// PUT    /api/tasks/:id      - Update a task
// DELETE /api/tasks/:id      - Delete a single task
// PATCH  /api/tasks/:id/toggle - Toggle completion status
// DELETE /api/tasks/completed  - Delete all completed tasks
// ============================================================

const express = require("express");
const Task = require("../models/Task");
const protect = require("../middleware/auth");
const { validateTask } = require("../middleware/validate");

const router = express.Router();

// Apply protect middleware to ALL routes in this file
// Every request to /api/tasks/* requires a valid JWT token
router.use(protect);

// -------------------------------------------------------
// @route   GET /api/tasks/stats
// @desc    Get statistics: total, completed, pending, overdue
// @access  Private
// NOTE: This must be defined BEFORE /:id to avoid conflicts
// -------------------------------------------------------
router.get("/stats", async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Use MongoDB aggregation to count tasks by category
    const stats = await Task.aggregate([
      { $match: { userId } }, // Only this user's tasks
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: ["$completed", 1, 0] } },
          pending: { $sum: { $cond: ["$completed", 0, 1] } },
          // Overdue: not completed AND dueDate is in the past
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$completed", false] },
                    { $lt: ["$dueDate", now] },
                    { $ne: ["$dueDate", null] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    // If no tasks found, return zeros
    const result = stats[0] || {
      total: 0,
      completed: 0,
      pending: 0,
      overdue: 0,
    };

    res.status(200).json({
      success: true,
      stats: {
        total: result.total,
        completed: result.completed,
        pending: result.pending,
        overdue: result.overdue,
      },
    });
  } catch (error) {
    next(error);
  }
});

// -------------------------------------------------------
// @route   GET /api/tasks
// @desc    Get all tasks for logged-in user
//          Supports: filter, search, sort via query params
//          Example: /api/tasks?status=pending&sort=priority&search=meeting
// @access  Private
// -------------------------------------------------------
router.get("/", async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status, search, sort, priority } = req.query;

    // Build the query object dynamically
    let query = { userId }; // Always filter by current user

    // Filter by completion status
    if (status === "completed") query.completed = true;
    if (status === "pending") query.completed = false;

    // Filter by priority
    if (priority && ["Low", "Medium", "High"].includes(priority)) {
      query.priority = priority;
    }

    // Search in title or description (case-insensitive regex)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Build sort object
    let sortOption = { createdAt: -1 }; // Default: newest first
    if (sort === "oldest") sortOption = { createdAt: 1 };
    if (sort === "priority") {
      // Sort by priority: High > Medium > Low
      // We use a custom sort by adding a computed field
      sortOption = { priority: -1, createdAt: -1 };
    }
    if (sort === "dueDate") sortOption = { dueDate: 1 };

    const tasks = await Task.find(query).sort(sortOption);

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
});

// -------------------------------------------------------
// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
// -------------------------------------------------------
router.post("/", validateTask, async (req, res, next) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    // Create task and link it to the logged-in user
    const task = await Task.create({
      userId: req.user._id, // Ownership is set automatically
      title,
      description,
      priority,
      dueDate: dueDate || null,
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully!",
      task,
    });
  } catch (error) {
    next(error);
  }
});

// -------------------------------------------------------
// @route   GET /api/tasks/:id
// @desc    Get a single task by ID
// @access  Private
// -------------------------------------------------------
router.get("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // AUTHORIZATION: Ensure the task belongs to the current user
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only view your own tasks.",
      });
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
});

// -------------------------------------------------------
// @route   PUT /api/tasks/:id
// @desc    Update a task (only the owner can update)
// @access  Private
// -------------------------------------------------------
router.put("/:id", validateTask, async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // AUTHORIZATION CHECK: Only the owner can update their task
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only edit your own tasks.",
      });
    }

    const { title, description, priority, dueDate, completed } = req.body;

    // Update the task with new values
    task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, priority, dueDate, completed },
      {
        new: true, // Return the updated document
        runValidators: true, // Run schema validators on update
      }
    );

    res.status(200).json({
      success: true,
      message: "Task updated successfully!",
      task,
    });
  } catch (error) {
    next(error);
  }
});

// -------------------------------------------------------
// @route   PATCH /api/tasks/:id/toggle
// @desc    Toggle task completion status (pending <-> completed)
// @access  Private
// -------------------------------------------------------
router.patch("/:id/toggle", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // AUTHORIZATION CHECK
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    // Flip the completed boolean
    task.completed = !task.completed;
    await task.save();

    res.status(200).json({
      success: true,
      message: `Task marked as ${task.completed ? "completed" : "pending"}`,
      task,
    });
  } catch (error) {
    next(error);
  }
});

// -------------------------------------------------------
// @route   DELETE /api/tasks/completed
// @desc    Delete ALL completed tasks for the current user
// @access  Private
// -------------------------------------------------------
router.delete("/completed/all", async (req, res, next) => {
  try {
    const result = await Task.deleteMany({
      userId: req.user._id,
      completed: true,
    });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} completed task(s) deleted`,
    });
  } catch (error) {
    next(error);
  }
});

// -------------------------------------------------------
// @route   DELETE /api/tasks/:id
// @desc    Delete a single task (only owner can delete)
// @access  Private
// -------------------------------------------------------
router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // AUTHORIZATION CHECK
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only delete your own tasks.",
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
