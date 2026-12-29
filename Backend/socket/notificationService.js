const Notification = require("../models/Notification");
const { getIO } = require("./socket");
const { sendPushNotification } = require("../services/pushNotificationService");

// Create and send a real-time notification
const createAndSendNotification = async (notificationData) => {

    // Save notification in MongoDB
    const notification = await Notification.create(notificationData);

    // Get notification details
    const populatedNotification = await Notification.findById(notification._id)
        .populate("sender", "name email role")
        .populate("relatedTask", "title taskType status");

    // Send notification to the recipient's private room
    getIO()
        .to(`user:${notificationData.recipient}`)
        .emit("notification:new", populatedNotification);

    try {
        await sendPushNotification(populatedNotification);
    } catch (error) {
        console.error("Browser push delivery failed:", error);
    }

    return populatedNotification;
};


// Create and send multiple notifications
const createAndSendMultipleNotifications = async (notificationsData) => {

    if (!notificationsData.length) {
        return [];
    }

    // Save all notifications
    const notifications = await Notification.insertMany(notificationsData);

    // Send each notification to its recipient
    for (const notification of notifications) {

        const populatedNotification = await Notification.findById(notification._id)
            .populate("sender", "name email role")
            .populate("relatedTask", "title taskType status");

        getIO()
            .to(`user:${notification.recipient}`)
            .emit("notification:new", populatedNotification);

        try {
            await sendPushNotification(populatedNotification);
        } catch (error) {
            console.error("Browser push delivery failed:", error);
        }
    }

    return notifications;
};


module.exports = {
    createAndSendNotification,
    createAndSendMultipleNotifications
};