import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    ClipboardList,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Bell,
    ArrowRight,
    CalendarDays,
    BriefcaseBusiness,
    RefreshCw
} from "lucide-react";

import { motion } from "framer-motion";

import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import {
    Reveal,
    AnimatedCard
} from "../../components/common/animatedComponents";

import "./EmployeeDashboard.css";

function EmployeeDashboard() {
    const { user } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [taskResponse, notificationResponse] =
                await Promise.all([
                    API.get("/tasks/my-tasks"),
                    API.get("/notifications/my-notifications")
                ]);

            setTasks(
                taskResponse.data.tasks || []
            );

            setNotifications(
                notificationResponse.data.notifications || []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const completedTasks = tasks.filter(
        task => task.status === "completed"
    ).length;

    const pendingTasks = tasks.filter(
        task => task.status === "pending"
    ).length;

    const inProgressTasks = tasks.filter(
        task => task.status === "in-progress"
    ).length;

    const overdueTasks = tasks.filter(task =>
        task.status !== "completed" &&
        task.dueDate &&
        new Date(task.dueDate) < new Date()
    ).length;

    const unreadNotifications = notifications.filter(
        notification => !notification.isRead
    ).length;

    const upcomingTasks = tasks
        .filter(task =>
            task.status !== "completed" &&
            task.dueDate &&
            new Date(task.dueDate) >= new Date()
        )
        .sort(
            (a, b) =>
                new Date(a.dueDate) - new Date(b.dueDate)
        )
        .slice(0, 5);

    const recentNotifications = notifications.slice(0, 4);

    const formatDate = date => {
        if (!date) return "No deadline";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getStatusClass = status => {
        return status?.toLowerCase().replace(/\s+/g, "-") || "pending";
    };

    const getGreeting = () => {
        const hour = new Date().getHours();

        if (hour < 12) return "Good morning";
        if (hour < 17) return "Good afternoon";

        return "Good evening";
    };

    if (loading) {
        return (
            <div className="employee-dashboard-loading">
                Loading your workspace...
            </div>
        );
    }

    if (error) {
        return (
            <div className="employee-dashboard-error">
                <AlertTriangle size={24} />

                <p>{error}</p>

                <button onClick={loadDashboard}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="employee-dashboard">

            {/* WELCOME SECTION */}

            <Reveal>
                <section className="employee-welcome">

                    <div>
                        <span className="employee-welcome-label">
                            EMPLOYEE WORKSPACE
                        </span>

                        <h1>
                            {getGreeting()},{" "}
                            {user?.name?.split(" ")[0] || "Employee"}!
                        </h1>

                        <p>
                            Here's your work overview.
                            Stay focused and keep making progress.
                        </p>

                        <div className="employee-welcome-date">
                            <CalendarDays size={16} />

                            {new Date().toLocaleDateString("en-IN", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                            })}
                        </div>
                    </div>

                    <div className="employee-welcome-decoration">
                        <BriefcaseBusiness size={75} />
                    </div>

                </section>
            </Reveal>

            {/* STATISTICS */}

            <div className="employee-stats-grid">

                <AnimatedCard className="employee-stat-card">
                    <div className="employee-stat-icon total">
                        <ClipboardList size={22} />
                    </div>

                    <div>
                        <span>Total Tasks</span>
                        <h2>{tasks.length}</h2>
                        <small>Assigned to you</small>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="employee-stat-card">
                    <div className="employee-stat-icon pending">
                        <Clock size={22} />
                    </div>

                    <div>
                        <span>Pending</span>
                        <h2>{pendingTasks}</h2>
                        <small>Awaiting action</small>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="employee-stat-card">
                    <div className="employee-stat-icon progress">
                        <RefreshCw size={22} />
                    </div>

                    <div>
                        <span>In Progress</span>
                        <h2>{inProgressTasks}</h2>
                        <small>Currently working</small>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="employee-stat-card">
                    <div className="employee-stat-icon completed">
                        <CheckCircle2 size={22} />
                    </div>

                    <div>
                        <span>Completed</span>
                        <h2>{completedTasks}</h2>
                        <small>Successfully finished</small>
                    </div>
                </AnimatedCard>

            </div>

            {/* MAIN CONTENT */}

            <div className="employee-dashboard-grid">

                {/* UPCOMING TASKS */}

                <Reveal>
                    <section className="employee-panel">

                        <div className="employee-panel-header">
                            <div>
                                <h2>Upcoming Tasks</h2>
                                <p>Your nearest deadlines</p>
                            </div>

                            <Link to="/employee/tasks">
                                View all
                                <ArrowRight size={15} />
                            </Link>
                        </div>

                        {upcomingTasks.length === 0 ? (
                            <div className="employee-empty">
                                <ClipboardList size={30} />

                                <h3>No upcoming tasks</h3>

                                <p>
                                    You're all caught up for now.
                                </p>
                            </div>
                        ) : (
                            <div className="employee-upcoming-list">

                                {upcomingTasks.map(task => (
                                    <motion.div
                                        key={task._id}
                                        className="employee-upcoming-item"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        <div className="employee-task-icon">
                                            <BriefcaseBusiness size={19} />
                                        </div>

                                        <div className="employee-task-info">
                                            <h3>{task.title}</h3>

                                            <span>
                                                {task.taskType === "onboarding"
                                                    ? "Onboarding Task"
                                                    : "Work Task"}
                                            </span>
                                        </div>

                                        <div className="employee-task-deadline">
                                            <span>Due date</span>

                                            <strong>
                                                {formatDate(task.dueDate)}
                                            </strong>
                                        </div>
                                    </motion.div>
                                ))}

                            </div>
                        )}

                    </section>
                </Reveal>

                {/* RECENT NOTIFICATIONS */}

                <Reveal>
                    <section className="employee-panel">

                        <div className="employee-panel-header">
                            <div>
                                <h2>Recent Notifications</h2>

                                <p>
                                    Your latest updates
                                </p>
                            </div>

                            <Link to="/employee/notifications">
                                View all
                                <ArrowRight size={15} />
                            </Link>
                        </div>

                        {recentNotifications.length === 0 ? (
                            <div className="employee-empty">
                                <Bell size={30} />

                                <h3>No notifications</h3>

                                <p>
                                    New updates will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="employee-notification-list">

                                {recentNotifications.map(notification => (
                                    <div
                                        key={notification._id}
                                        className={`employee-notification-item ${
                                            notification.isRead
                                                ? ""
                                                : "unread"
                                        }`}
                                    >
                                        <div className="employee-notification-icon">
                                            <Bell size={17} />
                                        </div>

                                        <div>
                                            <p>{notification.message}</p>

                                            <span>
                                                {formatDate(
                                                    notification.createdAt
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                ))}

                            </div>
                        )}

                    </section>
                </Reveal>

            </div>

            {/* BOTTOM OVERVIEW */}

            <Reveal>
                <section className="employee-bottom-section">

                    <div className="employee-progress-card">
                        <div>
                            <span>YOUR TASK PROGRESS</span>

                            <h2>
                                {tasks.length
                                    ? Math.round(
                                        (completedTasks / tasks.length) * 100
                                    )
                                    : 0}%
                            </h2>

                            <p>
                                Tasks completed successfully
                            </p>
                        </div>

                        <div className="employee-progress-circle">
                            <svg viewBox="0 0 120 120">
                                <circle
                                    cx="60"
                                    cy="60"
                                    r="48"
                                    className="progress-background"
                                />

                                <circle
                                    cx="60"
                                    cy="60"
                                    r="48"
                                    className="progress-value"
                                    style={{
                                        strokeDashoffset:
                                            301.6 -
                                            (
                                                completedTasks /
                                                Math.max(tasks.length, 1)
                                            ) * 301.6
                                    }}
                                />
                            </svg>

                            <strong>
                                {tasks.length
                                    ? Math.round(
                                        (completedTasks / tasks.length) * 100
                                    )
                                    : 0}%
                            </strong>
                        </div>
                    </div>

                    <div className="employee-alert-card">

                        <div className="employee-alert-icon">
                            <AlertTriangle size={23} />
                        </div>

                        <div>
                            <h3>Need assistance?</h3>

                            <p>
                                If you're stuck on an assigned task,
                                you can contact your mentor.
                            </p>

                            <Link to="/employee/help">
                                Get Help
                                <ArrowRight size={15} />
                            </Link>
                        </div>

                    </div>

                </section>
            </Reveal>

        </div>
    );
}

export default EmployeeDashboard;