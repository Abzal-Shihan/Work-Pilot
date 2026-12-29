const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        type: {
            type: String,
            enum: [
                "task-assigned",
                "task-submitted",
                "task-approved",
                "employee-stuck",
                "mentor-reply",
                "task-completed",
                "task-reminder",
                "mentor-assigned"
            ],
            required: true
        },

        message: {
            type: String,
            required: true
        },

        relatedTask: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            default: null
        },

        reminderStage: {
            type: String,
            enum: ["day-before", "due-date"],
            default: null
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Notification", notificationSchema);