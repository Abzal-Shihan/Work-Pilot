const mongoose = require("mongoose");

const onboardingChecklistItemSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            required: true
        },
        title: {
            type: String,
            required: true
        },
        completed: {
            type: Boolean,
            default: false
        },
        completedAt: {
            type: Date,
            default: null
        }
    },
    { _id: false }
);

// Calculate eligibility date accurately, including month-end dates
const getEligibilityDate = (joiningDate) => {
    const date = new Date(joiningDate);
    const originalDay = date.getDate();

    date.setDate(1);
    date.setMonth(date.getMonth() + 6);

    const lastDay = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0
    ).getDate();

    date.setDate(Math.min(originalDay, lastDay));

    return date;
};

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["admin", "employee"],
            default: "employee"
        },

        dateOfJoining: {
            type: Date,
            required: function () {
                return this.role === "employee";
            }
        },

        mentorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        profilePhoto: {
            type: String,
            default: ""
        },

        onboardingChecklist: {
            type: [onboardingChecklistItemSchema],
            default: []
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

// Check whether an employee has completed six months
userSchema.virtual("isMentorEligible").get(function () {
    if (this.role !== "employee" || !this.dateOfJoining) {
        return false;
    }

    return new Date() >= getEligibilityDate(this.dateOfJoining);
});

// Check whether an employee is still a new employee
userSchema.virtual("isNewEmployee").get(function () {
    if (this.role !== "employee" || !this.dateOfJoining) {
        return false;
    }

    return new Date() < getEligibilityDate(this.dateOfJoining);
});

module.exports = mongoose.model("User", userSchema);