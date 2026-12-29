const Task = require("../models/Task");
const User = require("../models/User");

const {
    createAndSendNotification,
    createAndSendMultipleNotifications
} = require("../socket/notificationService");


// Check whether an employee is within their first 6 months
const isNewEmployee = (employee) => {
    if (!employee || !employee.dateOfJoining) {
        return false;
    }

    const joiningDate = new Date(employee.dateOfJoining);

    if (Number.isNaN(joiningDate.getTime())) {
        return false;
    }

    const eligibilityDate = new Date(joiningDate);

    const originalDay = joiningDate.getDate();

    eligibilityDate.setDate(1);
    eligibilityDate.setMonth(eligibilityDate.getMonth() + 6);

    const lastDayOfMonth = new Date(
        eligibilityDate.getFullYear(),
        eligibilityDate.getMonth() + 1,
        0
    ).getDate();

    eligibilityDate.setDate(
        Math.min(originalDay, lastDayOfMonth)
    );

    return new Date() < eligibilityDate;
};


// ADMIN: Create and assign a task
const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            taskType,
            assignedTo,
            priority,
            dueDate
        } = req.body;

        if (!title || !description || !assignedTo || !dueDate) {
            return res.status(400).json({
                success: false,
                message: "Title, description, assigned employee and due date are required"
            });
        }

        const assignedAt = new Date();
        const normalizedDueDate =
            typeof dueDate === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(dueDate)
                ? new Date(`${dueDate}T00:00:00.000Z`)
                : null;
        const assignmentDay = new Date(Date.UTC(
            assignedAt.getUTCFullYear(),
            assignedAt.getUTCMonth(),
            assignedAt.getUTCDate()
        ));

        if (
            !normalizedDueDate ||
            Number.isNaN(normalizedDueDate.getTime()) ||
            normalizedDueDate.toISOString().slice(0, 10) !== dueDate ||
            normalizedDueDate < assignmentDay
        ) {
            return res.status(400).json({
                success: false,
                message: "Due date must be today or later"
            });
        }

        const employee = await User.findById(assignedTo);

        if (!employee || employee.role !== "employee") {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        if (!employee.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot assign tasks to an inactive employee"
            });
        }

        // Onboarding tasks are only for new employees
        if (
            taskType === "onboarding" &&
            !isNewEmployee(employee)
        ) {
            return res.status(400).json({
                success: false,
                message: "Onboarding tasks can only be assigned to new employees"
            });
        }

        const task = await Task.create({
            title,
            description,
            taskType: taskType || "work",
            assignedTo,
            assignedBy: req.user._id,
            priority: priority || "medium",
            assignedAt,
            dueDate: normalizedDueDate,
            progress: 0,
            status: "pending"
        });

        // Notify assigned employee
        try {
            await createAndSendNotification({
                recipient: employee._id,
                sender: req.user._id,
                type: "task-assigned",
                message: `A new task "${task.title}" has been assigned to you.`,
                relatedTask: task._id
            });
        } catch (notificationError) {
            console.error(
                "Task assignment notification error:",
                notificationError
            );
        }

        res.status(201).json({
            success: true,
            message: "Task created and assigned successfully",
            task
        });

    } catch (error) {
        console.error("Create task error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create task",
            error: error.message
        });
    }
};


// EMPLOYEE: Get personal tasks
const getMyTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            assignedTo: req.user._id
        })
            .populate("assignedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get my tasks error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch your tasks",
            error: error.message
        });
    }
};


// ADMIN: Get all tasks
const getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate("assignedTo", "name email dateOfJoining")
            .populate("assignedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get all tasks error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch tasks",
            error: error.message
        });
    }
};


// EMPLOYEE: Update task status
const updateTaskStatus = async (req, res) => {
    try {
        const { status, submissionDetails, progress } = req.body;

        if (!["in-progress", "submitted"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status"
            });
        }

        if (
            progress !== undefined &&
            (!Number.isInteger(progress) || progress < 0 || progress > 100)
        ) {
            return res.status(400).json({
                success: false,
                message: "Progress must be a whole number from 0 to 100"
            });
        }

        let task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        // Ensure employee owns this task
        if (
            task.assignedTo.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this task"
            });
        }

        if (task.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "This task is already completed"
            });
        }

        if (
            progress !== undefined &&
            progress < (task.progress || 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Task progress cannot be reduced"
            });
        }

        if (progress !== undefined && task.status === "submitted") {
            return res.status(400).json({
                success: false,
                message: "Submitted task progress cannot be changed"
            });
        }

        const newlySubmitted =
            status === "submitted" &&
            task.status !== "submitted";

        if (newlySubmitted && !submissionDetails?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide submission details"
            });
        }

        const updates = { status };
        if (progress !== undefined) {
            updates.progress = progress;
        }

        if (newlySubmitted) {
            updates.submissionDetails = submissionDetails.trim();
            updates.submittedAt = new Date();
        }

        if (progress !== undefined) {
            const updatedTask = await Task.findOneAndUpdate(
                {
                    _id: task._id,
                    assignedTo: req.user._id,
                    status: { $nin: ["submitted", "completed"] },
                    $or: [
                        { progress: { $lte: progress } },
                        { progress: { $exists: false } }
                    ]
                },
                { $set: updates },
                { new: true, runValidators: true }
            );

            if (!updatedTask) {
                return res.status(409).json({
                    success: false,
                    message: "Task progress changed. Refresh and try again."
                });
            }

            task = updatedTask;
        } else {
            Object.assign(task, updates);
            await task.save();
        }

        // Send notifications when employee submits a task
        if (newlySubmitted) {
            try {
                // Notify employee that submission was received
                await createAndSendNotification({
                    recipient: req.user._id,
                    sender: req.user._id,
                    type: "task-submitted",
                    message: `Your submission for "${task.title}" was received successfully and is waiting for admin approval.`,
                    relatedTask: task._id
                });

                // Find all active admins
                const admins = await User.find({
                    role: "admin",
                    isActive: true
                }).select("_id");

                // Notify all active admins
                if (admins.length > 0) {
                    await createAndSendMultipleNotifications(
                        admins.map((admin) => ({
                            recipient: admin._id,
                            sender: req.user._id,
                            type: "task-submitted",
                            message: `${req.user.name} submitted the task "${task.title}"`,
                            relatedTask: task._id
                        }))
                    );
                }

            } catch (notificationError) {
                console.error(
                    "Task submission notification error:",
                    notificationError
                );
            }
        }

        res.status(200).json({
            success: true,
            message: "Task status updated successfully",
            task
        });

    } catch (error) {
        console.error("Update task status error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update task status",
            error: error.message
        });
    }
};


// ADMIN: Approve a submitted task
const completeTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (task.status !== "submitted") {
            return res.status(400).json({
                success: false,
                message: "Only submitted tasks can be marked as completed"
            });
        }

        task.status = "completed";
        task.progress = 100;

        await task.save();

        // Notify employee that admin approved the task
        try {
            await createAndSendNotification({
                recipient: task.assignedTo,
                sender: req.user._id,
                type: "task-approved",
                message: `Your task "${task.title}" has been approved by the admin and marked as completed.`,
                relatedTask: task._id
            });

        } catch (notificationError) {
            console.error(
                "Task approval notification error:",
                notificationError
            );
        }

        res.status(200).json({
            success: true,
            message: "Task marked as completed",
            task
        });

    } catch (error) {
        console.error("Complete task error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to complete task",
            error: error.message
        });
    }
};


module.exports = {
    createTask,
    getMyTasks,
    getAllTasks,
    updateTaskStatus,
    completeTask
};