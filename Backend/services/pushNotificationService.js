const webPush = require("web-push");
const PushSubscription = require("../models/PushSubscription");

const publicKey = process.env.WEB_PUSH_PUBLIC_KEY;
const privateKey = process.env.WEB_PUSH_PRIVATE_KEY;
const pushConfigured = Boolean(publicKey && privateKey);

if (Boolean(publicKey) !== Boolean(privateKey)) {
    throw new Error(
        "Set both WEB_PUSH_PUBLIC_KEY and WEB_PUSH_PRIVATE_KEY to enable browser push."
    );
}

if (pushConfigured) {
    webPush.setVapidDetails(
        process.env.WEB_PUSH_SUBJECT || "mailto:admin@workpilot.local",
        publicKey,
        privateKey
    );
}

const sendPushNotification = async (notification) => {
    if (!pushConfigured) {
        return;
    }

    const subscriptions = await PushSubscription.find({
        user: notification.recipient
    }).lean();

    const targetUrl = notification.relatedTask
        ? "/employee/tasks"
        : "/employee/notifications";

    await Promise.all(subscriptions.map(async (subscription) => {
        try {
            await webPush.sendNotification(
                {
                    endpoint: subscription.endpoint,
                    keys: subscription.keys
                },
                JSON.stringify({
                    title: "WorkPilot",
                    body: notification.message,
                    url: targetUrl,
                    tag: notification._id.toString()
                }),
                { TTL: 60 * 60 * 24 }
            );
        } catch (error) {
            if (error.statusCode === 404 || error.statusCode === 410) {
                await PushSubscription.deleteOne({
                    _id: subscription._id
                });
                return;
            }

            console.error("Browser push delivery failed:", error.message);
        }
    }));
};

module.exports = {
    pushConfigured,
    publicKey,
    sendPushNotification
};
