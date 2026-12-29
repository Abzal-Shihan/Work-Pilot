import { useEffect, useState } from "react";
import {
    Users,
    ClipboardList,
    Clock,
    CheckCircle2,
    AlertCircle,
    RefreshCw
} from "lucide-react";
import { motion } from "framer-motion";

import API from "../../services/api";
import ProfileAvatar from "../../components/common/profileAvatar";
import {
    StaggerContainer,
    StaggerItem
} from "../../components/common/animatedComponents";

import "./AdminDashboard.css";

function AdminDashboard() {
    const [employees, setEmployees] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [employeeResponse, taskResponse] = await Promise.all([
                API.get("/employees"),
                API.get("/tasks")
            ]);

            setEmployees(
                employeeResponse.data.employees || []
            );

            setTasks(
                taskResponse.data.tasks || []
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

    const today = new Date();

    const pendingTasks = tasks.filter(
        task => task.status === "pending"
    );

    const completedTasks = tasks.filter(
        task => task.status === "completed"
    );

    const overdueTasks = tasks.filter(task => {
        return (
            task.status !== "completed" &&
            task.dueDate &&
            new Date(task.dueDate) < today
        );
    });

    const activeEmployees = employees.filter(
        employee => employee.isActive !== false
    );

    const stats = [
        {
            title: "Total Employees",
            value: employees.length,
            icon: Users,
            color: "blue"
        },
        {
            title: "Total Tasks",
            value: tasks.length,
            icon: ClipboardList,
            color: "purple"
        },
        {
            title: "Pending Tasks",
            value: pendingTasks.length,
            icon: Clock,
            color: "orange"
        },
        {
            title: "Completed Tasks",
            value: completedTasks.length,
            icon: CheckCircle2,
            color: "green"
        },
        {
            title: "Overdue Tasks",
            value: overdueTasks.length,
            icon: AlertCircle,
            color: "red"
        },
        {
            title: "Active Employees",
            value: activeEmployees.length,
            icon: Users,
            color: "dark"
        }
    ];

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loader-spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">

            <div className="dashboard-heading">

                <div>
                    <span className="dashboard-eyebrow">
                        OVERVIEW
                    </span>

                    <h1>Dashboard</h1>

                    <p>
                        Here's what's happening in your organisation.
                    </p>
                </div>

                <button
                    className="refresh-button"
                    onClick={loadDashboard}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            <StaggerContainer className="stats-grid">

                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <StaggerItem key={stat.title}>
                            <motion.div
                                className="stat-card"
                                whileHover={{ y: -4 }}
                            >
                                <div className="stat-card-top">
                                    <div className={`stat-icon ${stat.color}`}>
                                        <Icon size={21} />
                                    </div>
                                </div>

                                <h2>{stat.value}</h2>

                                <p>{stat.title}</p>
                            </motion.div>
                        </StaggerItem>
                    );
                })}

            </StaggerContainer>

            <div className="dashboard-bottom-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <div>
                            <h2>Recent Tasks</h2>
                            <p>Latest assigned tasks</p>
                        </div>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="empty-state">
                            <ClipboardList size={30} />
                            <p>No tasks have been assigned yet.</p>
                        </div>
                    ) : (
                        <div className="recent-task-list">

                            {[...tasks]
                                .sort(
                                    (a, b) =>
                                        new Date(b.createdAt || b.assignedAt) -
                                        new Date(a.createdAt || a.assignedAt)
                                )
                                .slice(0, 6)
                                .map(task => (
                                    <div
                                        className="recent-task"
                                        key={task._id}
                                    >
                                        <div className="recent-task-icon">
                                            <ClipboardList size={18} />
                                        </div>

                                        <div className="recent-task-info">
                                            <strong>{task.title}</strong>

                                            <span>
                                                {task.taskType === "onboarding"
                                                    ? "Onboarding task"
                                                    : "Work task"}
                                            </span>
                                        </div>

                                        <span
                                            className={`task-status ${task.status}`}
                                        >
                                            {task.status}
                                        </span>
                                    </div>
                                ))}

                        </div>
                    )}

                </section>

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <div>
                            <h2>Employee Overview</h2>
                            <p>Recently added employees</p>
                        </div>
                    </div>

                    {employees.length === 0 ? (
                        <div className="empty-state">
                            <Users size={30} />
                            <p>No employees found.</p>
                        </div>
                    ) : (
                        <div className="employee-list">

                            {[...employees]
                                .sort(
                                    (a, b) =>
                                        new Date(b.createdAt || 0) -
                                        new Date(a.createdAt || 0)
                                )
                                .slice(0, 6)
                                .map((employee, index) => (
                                    <div
                                        className="employee-item"
                                        key={employee._id || employee.email || `employee-${index}`}
                                    >
                                        
                                        <ProfileAvatar
                                            name={employee.name}
                                            photoUrl={employee.profilePhoto}
                                            className="employee-avatar"
                                        />

                                        <div className="employee-info">
                                            <strong>{employee.name}</strong>
                                            <span>{employee.email}</span>
                                        </div>

                                        <span
                                            className={
                                                employee.isActive === false
                                                    ? "employee-inactive"
                                                    : "employee-active"
                                            }
                                        >
                                            {employee.isActive === false
                                                ? "Inactive"
                                                : "Active"}
                                        </span>
                                    </div>
                                ))}

                        </div>
                    )}

                </section>

            </div>

        </div>
    );
}

export default AdminDashboard;