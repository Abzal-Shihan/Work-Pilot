const express = require("express");
const router = express.Router();

const {
    createTask,
    getMyTasks,
    getAllTasks,
    updateTaskStatus,
    completeTask
} = require("../controllers/taskController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Admin: Create and assign tasks
router.post("/", protect, adminOnly, createTask);

// Employee: View personal tasks
router.get("/my-tasks", protect, getMyTasks);

// Admin: View all tasks
router.get("/", protect, adminOnly, getAllTasks);

// Employee: Start or submit their own tasks
router.patch("/:id/status", protect, updateTaskStatus);

// Admin: Approve submitted tasks
router.patch("/:id/complete", protect, adminOnly, completeTask);

module.exports = router;