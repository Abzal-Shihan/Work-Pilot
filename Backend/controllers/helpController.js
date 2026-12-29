const HelpMessage = require("../models/HelpMessage");
const Task = require("../models/Task");
const User = require("../models/User");

const {
    createAndSendNotification
} = require("../socket/notificationService");


// EMPLOYEE: Report a problem to their assigned mentor
const reportProblem = async (req, res) => {
    try {
        const { taskId, reason } = req.body;

        if (!taskId || !reason || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task ID and problem description are required"
            });
        }

        const employee = await User.findById(req.user._id);

        if (!employee || employee.role !== "employee") {
            return res.status(403).json({
                success: false,
                message: "Only employees can report problems"
            });
        }

        if (!employee.mentorId) {
            return res.status(400).json({
                success: false,
                message: "You have not been assigned a mentor yet"
            });
        }

        const task = await Task.findOne({
            _id: taskId,
            assignedTo: employee._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found or not assigned to you"
            });
        }

        const mentor = await User.findOne({
            _id: employee.mentorId,
            role: "employee",
            isActive: true
        });

        if (!mentor) {
            return res.status(400).json({
                success: false,
                message: "Your assigned mentor is unavailable"
            });
        }

        const helpMessage = await HelpMessage.create({
            taskId: task._id,
            newEmployeeId: employee._id,
            mentorId: mentor._id,
            reason: reason.trim()
        });

        // Send real-time notification to mentor
        try {
            await createAndSendNotification({
                recipient: mentor._id,
                sender: employee._id,
                type: "employee-stuck",
                message: `${employee.name} needs help with "${task.title}"`,
                relatedTask: task._id
            });
        } catch (notificationError) {
            console.error("Mentor notification error:", notificationError);
        }

        const populatedMessage = await HelpMessage.findById(helpMessage._id)
            .populate("taskId", "title taskType")
            .populate("newEmployeeId", "name email")
            .populate("mentorId", "name email");

        res.status(201).json({
            success: true,
            message: "Your help request has been sent to your mentor",
            helpRequest: populatedMessage
        });

    } catch (error) {
        console.error("Report problem error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to send help request",
            error: error.message
        });
    }
};


// MENTOR: View help requests
const getMentorRequests = async (req, res) => {
    try {
        const requests = await HelpMessage.find({
            mentorId: req.user._id
        })
            .populate("taskId", "title taskType status dueDate")
            .populate("newEmployeeId", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get mentor requests error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve help requests",
            error: error.message
        });
    }
};


// MENTOR: Reply to an employee
const replyToRequest = async (req, res) => {
    try {
        const { mentorReply } = req.body;

        if (!mentorReply || !mentorReply.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a reply"
            });
        }

        const helpMessage = await HelpMessage.findOne({
            _id: req.params.id,
            mentorId: req.user._id
        });

        if (!helpMessage) {
            return res.status(404).json({
                success: false,
                message: "Help request not found"
            });
        }

        helpMessage.mentorReply = mentorReply.trim();
        helpMessage.repliedAt = new Date();

        await helpMessage.save();

        // Send real-time notification to employee
        try {
            await createAndSendNotification({
                recipient: helpMessage.newEmployeeId,
                sender: req.user._id,
                type: "mentor-reply",
                message: "Your mentor has replied to your help request",
                relatedTask: helpMessage.taskId
            });
        } catch (notificationError) {
            console.error("Employee notification error:", notificationError);
        }

        res.status(200).json({
            success: true,
            message: "Reply sent successfully",
            helpRequest: helpMessage
        });

    } catch (error) {
        console.error("Reply error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to send reply",
            error: error.message
        });
    }
};


// EMPLOYEE: View their help requests and mentor replies
const getMyHelpRequests = async (req, res) => {
    try {
        const requests = await HelpMessage.find({
            newEmployeeId: req.user._id
        })
            .populate("taskId", "title taskType status")
            .populate("mentorId", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get my help requests error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve help requests",
            error: error.message
        });
    }
};


// ADMIN: View all help requests
const getAllHelpRequests = async (req, res) => {
    try {
        const requests = await HelpMessage.find()
            .populate("taskId", "title taskType status")
            .populate("newEmployeeId", "name email")
            .populate("mentorId", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get all help requests error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve help requests",
            error: error.message
        });
    }
};


// ADMIN: Resolve a help request
const resolveHelpRequest = async (req, res) => {
    try {
        const helpMessage = await HelpMessage.findById(req.params.id);

        if (!helpMessage) {
            return res.status(404).json({
                success: false,
                message: "Help request not found"
            });
        }

        helpMessage.isResolved = true;

        await helpMessage.save();

        res.status(200).json({
            success: true,
            message: "Help request resolved successfully",
            helpRequest: helpMessage
        });

    } catch (error) {
        console.error("Resolve help request error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to resolve help request",
            error: error.message
        });
    }
};


module.exports = {
    reportProblem,
    getMentorRequests,
    replyToRequest,
    getMyHelpRequests,
    getAllHelpRequests,
    resolveHelpRequest
};