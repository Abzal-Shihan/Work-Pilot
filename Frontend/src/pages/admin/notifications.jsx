import { useEffect, useState } from "react";
import {
    Bell,
    CheckCheck,
    ClipboardList,
    AlertCircle,
    MessageSquare,
    CheckCircle2,
    RefreshCw,
    Clock,
    UserCheck
} from "lucide-react";

import { motion } from "framer-motion";
import API from "../../services/api";
import { Reveal, AnimatedCard } from "../../components/common/animatedComponents";

import "./Notifications.css";

const notificationIcons = {
    "task-assigned": ClipboardList,
    "task-submitted": CheckCircle2,
    "task-approved": CheckCircle2,
    "task-completed": CheckCircle2,
    "employee-stuck": AlertCircle,
    "mentor-reply": MessageSquare,
    "mentor-assigned": UserCheck,
    "task-reminder": Clock
};

const notificationLabels = {
    "task-assigned": "Task Assigned",
    "task-submitted": "Task Submitted",
    "task-approved": "Task Approved",
    "task-completed": "Task Completed",
    "employee-stuck": "Employee Needs Help",
    "mentor-reply": "Mentor Reply",
    "mentor-assigned": "Mentor Assigned",
    "task-reminder": "Task Reminder"
};

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/notifications/all");

            const data = response.data;

            setNotifications(
                data.notifications ||
                data.allNotifications ||
                []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load notifications."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            await API.patch(`/notifications/${id}/read`);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === id
                        ? { ...notification, isRead: true }
                        : notification
                )
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to mark notification as read."
            );
        }
    };

    const markAllAsRead = async () => {
        try {
            await API.patch("/notifications/mark-all-read");

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to mark all notifications as read."
            );
        }
    };

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    const filteredNotifications = notifications.filter(
        (notification) => {
            if (filter === "all") return true;
            if (filter === "unread") return !notification.isRead;

            return notification.type === filter;
        }
    );

    const formatDate = (date) => {
        if (!date) return "Recently";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getSenderName = (sender) => {
        if (!sender) return "WorkPilot";

        if (typeof sender === "object") {
            return sender.name || "WorkPilot";
        }

        return "WorkPilot";
    };

    const getRecipientName = (recipient) => {
        if (!recipient || typeof recipient !== "object") {
            return "Unknown";
        }

        return recipient.name || "Unknown";
    };

    return (
        <div className="notifications-page">

            <Reveal>
                <div className="notifications-header">
                    <div>
                        <span className="notifications-eyebrow">
                            COMMUNICATION CENTER
                        </span>

                        <h1>Notifications</h1>

                        <p>
                            Stay updated with employee activities and
                            important workplace updates.
                        </p>
                    </div>

                    <div className="notification-header-actions">
                        <button
                            className="notification-refresh"
                            onClick={loadNotifications}
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>

                        <button
                            className="mark-all-button"
                            onClick={markAllAsRead}
                            disabled={unreadCount === 0}
                        >
                            <CheckCheck size={17} />
                            Mark all as read
                        </button>
                    </div>
                </div>
            </Reveal>

            <div className="notification-stats">

                <AnimatedCard className="notification-stat-card">
                    <div className="notification-stat-icon total">
                        <Bell size={21} />
                    </div>

                    <div>
                        <span>Total Notifications</span>
                        <h2>{notifications.length}</h2>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="notification-stat-card">
                    <div className="notification-stat-icon unread">
                        <AlertCircle size={21} />
                    </div>

                    <div>
                        <span>Unread</span>
                        <h2>{unreadCount}</h2>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="notification-stat-card">
                    <div className="notification-stat-icon read">
                        <CheckCircle2 size={21} />
                    </div>

                    <div>
                        <span>Read</span>
                        <h2>{notifications.length - unreadCount}</h2>
                    </div>
                </AnimatedCard>

            </div>

            <Reveal>
                <div className="notification-content-card">

                    <div className="notification-content-header">
                        <div>
                            <h2>All Notifications</h2>
                            <p>
                                Updates from your WorkPilot workspace
                            </p>
                        </div>

                        <span className="notification-count">
                            {filteredNotifications.length} notifications
                        </span>
                    </div>

                    <div className="notification-filters">
                        {[
                            { label: "All", value: "all" },
                            { label: "Unread", value: "unread" },
                            { label: "Task Assigned", value: "task-assigned" },
                            { label: "Task Submitted", value: "task-submitted" },
                            { label: "Task Approved", value: "task-approved" },
                            { label: "Task Completed", value: "task-completed" },
                            { label: "Task Reminder", value: "task-reminder" },
                            { label: "Employee Help", value: "employee-stuck" },
                            { label: "Mentor Reply", value: "mentor-reply" },
                            { label: "Mentor Assigned", value: "mentor-assigned" }
                        ].map((item) => (
                            <button
                                key={item.value}
                                className={
                                    filter === item.value ? "active" : ""
                                }
                                onClick={() => setFilter(item.value)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="notifications-message">
                            Loading notifications...
                        </div>
                    ) : error ? (
                        <div className="notifications-error">
                            <AlertCircle size={20} />
                            {error}
                        </div>
                    ) : filteredNotifications.length === 0 ? (
                        <div className="notifications-empty">
                            <div>
                                <Bell size={30} />
                            </div>

                            <h3>No notifications found</h3>

                            <p>
                                There are no notifications in this category.
                            </p>
                        </div>
                    ) : (
                        <div className="notification-list">

                            {filteredNotifications.map((notification) => {
                                const Icon =
                                    notificationIcons[notification.type] || Bell;

                                return (
                                    <motion.div
                                        key={notification._id}
                                        className={`notification-item ${
                                            notification.isRead ? "read" : "unread"
                                        }`}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        <div className={`notification-item-icon ${notification.type}`}>
                                            <Icon size={21} />
                                        </div>

                                        <div className="notification-item-content">

                                            <div className="notification-item-top">
                                                <div className="notification-title-row">
                                                    <h3>
                                                        {notificationLabels[notification.type] ||
                                                            "Notification"}
                                                    </h3>

                                                    {!notification.isRead && (
                                                        <span className="unread-indicator">
                                                            New
                                                        </span>
                                                    )}
                                                </div>

                                                <span className="notification-date">
                                                    <Clock size={13} />
                                                    {formatDate(
                                                        notification.createdAt
                                                    )}
                                                </span>
                                            </div>

                                            <p>{notification.message}</p>

                                            <div className="notification-item-bottom">
                                                <div className="notification-attribution">
                                                    <span className="notification-recipient">
                                                        To: {getRecipientName(notification.recipient)}
                                                    </span>

                                                    <span className="notification-sender">
                                                        From: {getSenderName(notification.sender)}
                                                    </span>
                                                </div>

                                                {!notification.isRead && (
                                                    <button
                                                        onClick={() =>
                                                            markAsRead(notification._id)
                                                        }
                                                    >
                                                        <CheckCheck size={15} />
                                                        Mark as read
                                                    </button>
                                                )}
                                            </div>

                                        </div>
                                    </motion.div>
                                );
                            })}

                        </div>
                    )}

                </div>
            </Reveal>

        </div>
    );
}

export default Notifications;