const Notification = require("../models/Notification");
const PushSubscription = require("../models/PushSubscription");
const {
    pushConfigured,
    publicKey
} = require("../services/pushNotificationService");

const getPushConfiguration = (req, res) => {
    res.status(200).json({
        success: true,
        enabled: pushConfigured,
        publicKey: pushConfigured ? publicKey : null
    });
};

const savePushSubscription = async (req, res) => {
    const { endpoint, keys } = req.body;

    if (
        !pushConfigured ||
        typeof endpoint !== "string" ||
        !keys ||
        typeof keys.p256dh !== "string" ||
        typeof keys.auth !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: pushConfigured
                ? "A valid browser push subscription is required"
                : "Browser push is not configured on this server"
        });
    }

    try {
        const subscriptionUrl = new URL(endpoint);

        if (subscriptionUrl.protocol !== "https:") {
            return res.status(400).json({
                success: false,
                message: "Browser push subscriptions must use HTTPS"
            });
        }

        await PushSubscription.findOneAndUpdate(
            { endpoint },
            {
                $set: {
                    user: req.user._id,
                    endpoint,
                    keys: {
                        p256dh: keys.p256dh,
                        auth: keys.auth
                    }
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Browser push enabled"
        });
    } catch (error) {
        console.error("Save browser push subscription error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to enable browser push"
        });
    }
};

const removePushSubscription = async (req, res) => {
    const { endpoint } = req.body;

    if (typeof endpoint !== "string") {
        return res.status(400).json({
            success: false,
            message: "A browser push subscription endpoint is required"
        });
    }

    try {
        await PushSubscription.deleteOne({
            user: req.user._id,
            endpoint
        });

        res.status(200).json({
            success: true,
            message: "Browser push subscription removed"
        });
    } catch (error) {
        console.error("Remove browser push subscription error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to remove browser push subscription"
        });
    }
};

// GET: View personal notifications
const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            recipient: req.user._id
        })
            .populate("sender", "name email role")
            .populate("relatedTask", "title taskType status")
            .sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            isRead: false
        });

        res.status(200).json({
            success: true,
            count: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        console.error("Get notifications error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve notifications",
            error: error.message
        });
    }
};


// PATCH: Mark one notification as read
const markNotificationAsRead = async (req, res) => {
    try {
        const notificationQuery = {
            _id: req.params.id
        };

        if (req.user.role !== "admin") {
            notificationQuery.recipient = req.user._id;
        }

        const notification = await Notification.findOne(notificationQuery);

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        notification.isRead = true;
        await notification.save();

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        console.error("Mark notification error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update notification",
            error: error.message
        });
    }
};


// PATCH: Mark all visible notifications as read
const markAllNotificationsAsRead = async (req, res) => {
    try {
        const notificationQuery = {
            isRead: false
        };

        if (req.user.role !== "admin") {
            notificationQuery.recipient = req.user._id;
        }

        await Notification.updateMany(
            notificationQuery,
            {
                $set: { isRead: true }
            }
        );

        res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });

    } catch (error) {
        console.error("Mark all notifications error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update notifications",
            error: error.message
        });
    }
};


// ADMIN: View all notifications
const getAllNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find()
            .populate("recipient", "name email role")
            .populate("sender", "name email role")
            .populate("relatedTask", "title taskType status")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("Get all notifications error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve notifications",
            error: error.message
        });
    }
};


module.exports = {
    getPushConfiguration,
    savePushSubscription,
    removePushSubscription,
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    getAllNotifications
};