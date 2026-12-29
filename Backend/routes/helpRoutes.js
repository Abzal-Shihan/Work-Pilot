const express = require("express");
const router = express.Router();

const {
    reportProblem,
    getMentorRequests,
    replyToRequest,
    getMyHelpRequests,
    getAllHelpRequests,
    resolveHelpRequest
} = require("../controllers/helpController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Employee: Report a problem
router.post("/report", protect, reportProblem);

// Mentor: View help requests
router.get("/mentor-requests", protect, getMentorRequests);

// Mentor: Reply to a help request
router.patch("/reply/:id", protect, replyToRequest);

// Employee: View their help requests and replies
router.get("/my-requests", protect, getMyHelpRequests);

// Admin: Monitor all help requests
router.get("/all", protect, adminOnly, getAllHelpRequests);

// Admin: Resolve a help request
router.patch("/resolve/:id", protect, adminOnly, resolveHelpRequest);

module.exports = router;