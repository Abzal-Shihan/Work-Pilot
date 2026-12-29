const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Calculate six-month eligibility date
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

// USER LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find user and populate assigned mentor
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).populate("mentorId", "name email dateOfJoining profilePhoto");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Calculate employee status
        const isEmployee = user.role === "employee";

        const eligibilityDate =
            isEmployee && user.dateOfJoining
                ? getEligibilityDate(user.dateOfJoining)
                : null;

        const isNewEmployee =
            isEmployee &&
            eligibilityDate &&
            new Date() < eligibilityDate;

        const isMentorEligible =
            isEmployee &&
            eligibilityDate &&
            new Date() >= eligibilityDate;

        // Generate JWT
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Send user information
        res.status(200).json({
            success: true,
            message: "Login successful",
            token,

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,

                dateOfJoining: user.dateOfJoining,
                profilePhoto: user.profilePhoto,

                isNewEmployee: Boolean(isNewEmployee),

                isMentorEligible: Boolean(isMentorEligible),

                mentorId: user.mentorId
                    ? user.mentorId._id
                    : null,

                mentor: user.mentorId
                    ? {
                        id: user.mentorId._id,
                        name: user.mentorId.name,
                        email: user.mentorId.email,
                        dateOfJoining: user.mentorId.dateOfJoining,
                        profilePhoto: user.mentorId.profilePhoto
                    }
                    : null
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Server error during login"
        });
    }
};

module.exports = { login };