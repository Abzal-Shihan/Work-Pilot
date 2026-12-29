const express = require("express");

const router = express.Router();

const { login } = require("../controllers/authController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Login route
router.post("/login", login);

// Check logged-in user
router.get("/me", protect, (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
});

// Admin-only test route
router.get("/admin-test", protect, adminOnly, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Admin access verified"
    });
});

module.exports = router;