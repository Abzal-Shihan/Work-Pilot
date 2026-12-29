import { useEffect, useState } from "react";
import {
    Bell,
    Check,
    CheckCheck,
    ClipboardList,
    MessageCircle,
    AlertCircle,
    Clock,
    RefreshCw
} from "lucide-react";

import API from "../../services/api";
import "./employeeNotifications.css";

const EmployeeNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                "/notifications/my-notifications"
            );

            setNotifications(
                response.data.notifications || []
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
        fetchNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            await API.patch(`/notifications/${id}/read`);

            setNotifications((previous) =>
                previous.map((item) =>
                    item._id === id
                        ? { ...item, isRead: true }
                        : item
                )
            );
        } catch (err) {
            console.error("Failed to mark notification as read:", err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await API.patch("/notifications/mark-all-read");

            setNotifications((previous) =>
                previous.map((item) => ({
                    ...item,
                    isRead: true
                }))
            );
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case "task-assigned":
                return <ClipboardList />;

            case "task-submitted":
                return <Check />;

            case "employee-stuck":
                return <AlertCircle />;

            case "mentor-reply":
                return <MessageCircle />;

            case "mentor-assigned":
                return <MessageCircle />;

            case "task-reminder":
                return <Clock />;

            default:
                return <Bell />;
        }
    };

    const getNotificationLabel = (type) => {
        const labels = {
            "task-assigned": "Task Assigned",
            "task-submitted": "Task Submitted",
            "employee-stuck": "Help Request",
            "mentor-reply": "Mentor Reply",
            "mentor-assigned": "Mentor Assigned",
            "task-reminder": "Task Reminder"
        };

        return labels[type] || "Notification";
    };

    const formatDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const unreadCount = notifications.filter(
        (item) => !item.isRead
    ).length;

    const filteredNotifications = notifications.filter(
        (item) => {
            if (filter === "unread") return !item.isRead;
            if (filter === "read") return item.isRead;
            return true;
        }
    );

    return (
        <div className="employee-notifications">

            <div className="employee-notifications-header">
                <div>
                    <span className="employee-page-label">
                        COMMUNICATION
                    </span>

                    <h1>Notifications</h1>

                    <p>
                        Stay updated with your tasks and mentor activities.
                    </p>
                </div>

                <button
                    className="notification-refresh-btn"
                    onClick={fetchNotifications}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="employee-notification-stats">

                <div className="employee-notification-stat">
                    <div className="notification-stat-icon">
                        <Bell />
                    </div>

                    <div>
                        <h3>{notifications.length}</h3>
                        <p>Total Notifications</p>
                    </div>
                </div>

                <div className="employee-notification-stat">
                    <div className="notification-stat-icon unread-icon">
                        <AlertCircle />
                    </div>

                    <div>
                        <h3>{unreadCount}</h3>
                        <p>Unread Notifications</p>
                    </div>
                </div>

            </div>

            <div className="employee-notification-toolbar">

                <div className="notification-filters">

                    {["all", "unread", "read"].map((item) => (
                        <button
                            key={item}
                            className={
                                filter === item ? "active" : ""
                            }
                            onClick={() => setFilter(item)}
                        >
                            {item.charAt(0).toUpperCase() +
                                item.slice(1)}
                        </button>
                    ))}

                </div>

                <button
                    className="mark-all-read-btn"
                    onClick={markAllAsRead}
                    disabled={unreadCount === 0}
                >
                    <CheckCheck size={16} />
                    Mark all as read
                </button>

            </div>

            <div className="employee-notification-list">

                {loading ? (

                    <div className="notification-empty">
                        Loading notifications...
                    </div>

                ) : error ? (

                    <div className="notification-empty">
                        {error}
                    </div>

                ) : filteredNotifications.length === 0 ? (

                    <div className="notification-empty">
                        <Bell size={35} />

                        <h3>No notifications found</h3>

                        <p>
                            You're all caught up!
                        </p>
                    </div>

                ) : (

                    filteredNotifications.map((notification) => (

                        <div
                            key={notification._id}
                            className={`employee-notification-card ${
                                notification.isRead ? "read" : "unread"
                            }`}
                        >

                            <div className="employee-notification-icon">
                                {getNotificationIcon(
                                    notification.type
                                )}
                            </div>

                            <div className="employee-notification-content">

                                <div className="employee-notification-top">
                                    <span className="notification-type">
                                        {getNotificationLabel(
                                            notification.type
                                        )}
                                    </span>

                                    {!notification.isRead && (
                                        <span className="notification-unread-dot" />
                                    )}
                                </div>

                                <p className="notification-message">
                                    {notification.message}
                                </p>

                                <span className="notification-date">
                                    <Clock size={13} />
                                    {formatDate(notification.createdAt)}
                                </span>

                            </div>

                            {!notification.isRead && (
                                <button
                                    className="notification-read-btn"
                                    onClick={() =>
                                        markAsRead(notification._id)
                                    }
                                    title="Mark as read"
                                >
                                    <Check size={17} />
                                </button>
                            )}

                        </div>

                    ))

                )}

            </div>

        </div>
    );
};

export default EmployeeNotifications;