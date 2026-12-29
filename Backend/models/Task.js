const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        taskType: {
            type: String,
            enum: ["work", "onboarding"],
            required: true
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        assignedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        priority: {
            type: String,
            enum: ["low", "medium", "high", "urgent"],
            default: "medium"
        },

        progress: {
            type: Number,
            min: 0,
            max: 100,
            validate: Number.isInteger,
            default: 0
        },

        status: {
            type: String,
            enum: [
                "pending",
                "in-progress",
                "submitted",
                "overdue",
                "completed"
            ],
            default: "pending"
        },

        assignedAt: {
            type: Date,
            default: Date.now
        },

        dueDate: {
            type: Date,
            required: true
        },

        submittedAt: {
            type: Date,
            default: null
        },

        submissionDetails: {
            type: String,
            default: ""
        },

        remindersSent: {
            type: [String],
            enum: ["day-before", "due-date"],
            default: []
        }

    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Task", taskSchema);