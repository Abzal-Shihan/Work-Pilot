const express = require("express");
const router = express.Router();

const {
    getPushConfiguration,
    savePushSubscription,
    removePushSubscription,
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    getAllNotifications
} = require("../controllers/notificationController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/push-key", getPushConfiguration);
router.put("/push-subscription", savePushSubscription);
router.delete("/push-subscription", removePushSubscription);

// Personal notifications
router.get("/my-notifications", getMyNotifications);

// Mark all as read
router.patch("/mark-all-read", markAllNotificationsAsRead);

// Mark one as read
router.patch("/:id/read", markNotificationAsRead);

// Admin: View all notifications
router.get("/all", adminOnly, getAllNotifications);

module.exports = router;