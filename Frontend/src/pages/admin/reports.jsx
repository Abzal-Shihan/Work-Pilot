import { useEffect, useState } from "react";
import {
    Users,
    ClipboardList,
    CheckCircle2,
    Clock,
    AlertTriangle,
    RefreshCw
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import API from "../../services/api";

import {
    Reveal,
    AnimatedCard
} from "../../components/common/animatedComponents";

import "./Reports.css";

const COLORS = [
    "#526fe5",
    "#16a37b",
    "#f0a43a",
    "#e45b67",
    "#8956c9"
];

function Reports() {
    const [employees, setEmployees] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReports = async () => {
        try {
            setLoading(true);
            setError("");

            const [employeeResponse, taskResponse] =
                await Promise.all([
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
                "Unable to load reports."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReports();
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

    const submittedTasks = tasks.filter(
        task => task.status === "submitted"
    ).length;

    const overdueTasks = tasks.filter(task => {
        return (
            task.status !== "completed" &&
            task.dueDate &&
            new Date(task.dueDate) < new Date()
        );
    }).length;

    const workTasks = tasks.filter(
        task => task.taskType === "work"
    ).length;

    const onboardingTasks = tasks.filter(
        task => task.taskType === "onboarding"
    ).length;

    const taskStatusData = [
        { name: "Completed", value: completedTasks },
        { name: "Pending", value: pendingTasks },
        { name: "In Progress", value: inProgressTasks },
        { name: "Submitted", value: submittedTasks },
        { name: "Overdue", value: overdueTasks }
    ];

    const priorityData = [
        {
            name: "High",
            count: tasks.filter(
                task => task.priority === "high"
            ).length
        },
        {
            name: "Medium",
            count: tasks.filter(
                task => task.priority === "medium"
            ).length
        },
        {
            name: "Low",
            count: tasks.filter(
                task => task.priority === "low"
            ).length
        }
    ];

    const taskTypeData = [
        { name: "Work Tasks", value: workTasks },
        { name: "Onboarding", value: onboardingTasks }
    ];

    const activeEmployees = employees.filter(
        employee => employee.isActive !== false
    ).length;

    const formatPercentage = (value) => {
        if (!tasks.length) return "0%";

        return `${Math.round((value / tasks.length) * 100)}%`;
    };

    if (loading) {
        return (
            <div className="reports-loading">
                Loading analytics...
            </div>
        );
    }

    if (error) {
        return (
            <div className="reports-error">
                <AlertTriangle size={22} />
                <p>{error}</p>

                <button onClick={loadReports}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="reports-page">

            {/* HEADER */}

            <Reveal>
                <div className="reports-header">
                    <div>
                        <span className="reports-eyebrow">
                            WORKSPACE INSIGHTS
                        </span>

                        <h1>Reports & Analytics</h1>

                        <p>
                            Monitor employee activity and
                            task performance across WorkPilot.
                        </p>
                    </div>

                    <button
                        className="reports-refresh"
                        onClick={loadReports}
                    >
                        <RefreshCw size={17} />
                        Refresh Data
                    </button>
                </div>
            </Reveal>

            {/* STATISTICS */}

            <div className="reports-stats">

                <AnimatedCard className="report-stat-card">
                    <div className="report-stat-icon employees">
                        <Users size={22} />
                    </div>

                    <div>
                        <span>Total Employees</span>
                        <h2>{employees.length}</h2>
                        <small>
                            {activeEmployees} active employees
                        </small>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="report-stat-card">
                    <div className="report-stat-icon tasks">
                        <ClipboardList size={22} />
                    </div>

                    <div>
                        <span>Total Tasks</span>
                        <h2>{tasks.length}</h2>
                        <small>All assigned tasks</small>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="report-stat-card">
                    <div className="report-stat-icon completed">
                        <CheckCircle2 size={22} />
                    </div>

                    <div>
                        <span>Completed Tasks</span>
                        <h2>{completedTasks}</h2>
                        <small>
                            {formatPercentage(completedTasks)} of tasks
                        </small>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="report-stat-card">
                    <div className="report-stat-icon pending">
                        <Clock size={22} />
                    </div>

                    <div>
                        <span>Pending Tasks</span>
                        <h2>{pendingTasks}</h2>
                        <small>Awaiting employee action</small>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="report-stat-card">
                    <div className="report-stat-icon overdue">
                        <AlertTriangle size={22} />
                    </div>

                    <div>
                        <span>Overdue Tasks</span>
                        <h2>{overdueTasks}</h2>
                        <small>Past their due date</small>
                    </div>
                </AnimatedCard>

            </div>

            {/* CHARTS */}

            <div className="reports-charts">

                {/* TASK STATUS */}

                <Reveal>
                    <div className="report-chart-card">
                        <div className="report-chart-header">
                            <div>
                                <h2>Task Status Overview</h2>
                                <p>
                                    Distribution of task progress
                                </p>
                            </div>
                        </div>

                        <div className="report-chart">
                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >
                                <PieChart>
                                    <Pie
                                        data={taskStatusData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={105}
                                        innerRadius={60}
                                        paddingAngle={3}
                                    >
                                        {taskStatusData.map(
                                            (entry, index) => (
                                                <Cell
                                                    key={entry.name}
                                                    fill={
                                                        COLORS[index % COLORS.length]
                                                    }
                                                />
                                            )
                                        )}
                                    </Pie>

                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Reveal>

                {/* PRIORITY */}

                <Reveal>
                    <div className="report-chart-card">
                        <div className="report-chart-header">
                            <div>
                                <h2>Task Priority</h2>
                                <p>
                                    Tasks grouped by priority
                                </p>
                            </div>
                        </div>

                        <div className="report-chart">
                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >
                                <BarChart data={priorityData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <Tooltip />

                                    <Bar
                                        dataKey="count"
                                        name="Tasks"
                                        fill="#526fe5"
                                        radius={[7, 7, 0, 0]}
                                        barSize={45}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Reveal>

            </div>

            {/* TASK TYPE AND ACTIVITY */}

            <div className="reports-bottom-grid">

                <div className="report-summary-card">
                    <h2>Task Distribution</h2>
                    <p>Work and onboarding tasks</p>

                    <div className="distribution-row">
                        <div>
                            <span>Work Tasks</span>
                            <strong>{workTasks}</strong>
                        </div>

                        <div className="distribution-track">
                            <div
                                className="distribution-fill work"
                                style={{
                                    width: tasks.length
                                        ? `${(workTasks / tasks.length) * 100}%`
                                        : "0%"
                                }}
                            />
                        </div>
                    </div>

                    <div className="distribution-row">
                        <div>
                            <span>Onboarding Tasks</span>
                            <strong>{onboardingTasks}</strong>
                        </div>

                        <div className="distribution-track">
                            <div
                                className="distribution-fill onboarding"
                                style={{
                                    width: tasks.length
                                        ? `${(onboardingTasks / tasks.length) * 100}%`
                                        : "0%"
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="report-summary-card">
                    <h2>Task Activity</h2>
                    <p>Current task progress</p>

                    <div className="activity-row">
                        <span>Completed</span>
                        <strong>{completedTasks}</strong>
                    </div>

                    <div className="activity-row">
                        <span>In Progress</span>
                        <strong>{inProgressTasks}</strong>
                    </div>

                    <div className="activity-row">
                        <span>Submitted</span>
                        <strong>{submittedTasks}</strong>
                    </div>

                    <div className="activity-row">
                        <span>Pending</span>
                        <strong>{pendingTasks}</strong>
                    </div>
                </div>

            </div>

            <div className="reports-footer">
                Report data is based on currently available
                WorkPilot employee and task records.
            </div>

        </div>
    );
}

export default Reports;