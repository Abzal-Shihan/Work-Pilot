import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    ClipboardList,
    Clock,
    CheckCircle2,
    AlertCircle,
    Search,
    Play,
    Send,
    X,
    CalendarDays,
    Flag,
    RefreshCw
} from "lucide-react";

import API from "../../services/api";
import { Reveal, AnimatedCard } from "../../components/common/animatedComponents";

import "./EmployeeTasks.css";

const fetchEmployeeTasks = async () => {
    const response = await API.get("/tasks/my-tasks");
    return response.data.tasks || [];
};

const getTaskLoadErrorMessage = (err) =>
    err.response?.data?.message || "Unable to load your tasks.";

function EmployeeTasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const [selectedTask, setSelectedTask] = useState(null);
    const [submissionDetails, setSubmissionDetails] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [progressDrafts, setProgressDrafts] = useState({});
    const [savingProgressFor, setSavingProgressFor] = useState(null);

    const loadTasks = async () => {
        try {
            setLoading(true);
            setError("");
            setTasks(await fetchEmployeeTasks());
        } catch (err) {
            setError(getTaskLoadErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isActive = true;

        const loadInitialTasks = async () => {
            try {
                const loadedTasks = await fetchEmployeeTasks();
                if (isActive) setTasks(loadedTasks);
            } catch (err) {
                if (isActive) setError(getTaskLoadErrorMessage(err));
            } finally {
                if (isActive) setLoading(false);
            }
        };

        loadInitialTasks();

        return () => {
            isActive = false;
        };
    }, []);

    const closeSubmissionModal = () => {
        setSelectedTask(null);
        setSubmissionDetails("");
    };

    const getTaskStatus = (task) => {
        if (
            task.status !== "completed" &&
            task.status !== "submitted" &&
            task.dueDate &&
            new Date(task.dueDate).toISOString().slice(0, 10) <
                new Date().toISOString().slice(0, 10)
        ) {
            return "overdue";
        }

        return task.status;
    };

    const getTaskProgress = (task) =>
        task.status === "completed"
            ? 100
            : Number(task.progress) || 0;

    const startTask = async (task) => {
        try {
            await API.patch(`/tasks/${task._id}/status`, {
                status: "in-progress"
            });

            await loadTasks();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to start this task."
            );
        }
    };

    const saveProgress = async (task) => {
        const savedProgress = getTaskProgress(task);
        const progress = Number(
            progressDrafts[task._id] ?? savedProgress
        );

        if (progress <= savedProgress) return;

        try {
            setSavingProgressFor(task._id);

            await API.patch(`/tasks/${task._id}/status`, {
                status: "in-progress",
                progress
            });

            setProgressDrafts((previous) => {
                const next = { ...previous };
                delete next[task._id];
                return next;
            });

            await loadTasks();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to update task progress."
            );
        } finally {
            setSavingProgressFor(null);
        }
    };

    const submitTask = async (e) => {
        e.preventDefault();

        if (!submissionDetails.trim()) {
            alert("Please enter your submission details.");
            return;
        }

        try {
            setSubmitting(true);

           await API.patch(
    `/tasks/${selectedTask._id}/status`,
    {
        status: "submitted",
        submissionDetails
    }
);

            closeSubmissionModal();

            await loadTasks();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to submit your task."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const filteredTasks = tasks.filter((task) => {
        const matchesSearch =
            task.title?.toLowerCase().includes(search.toLowerCase()) ||
            task.description?.toLowerCase().includes(search.toLowerCase());

        const status = getTaskStatus(task);

        const matchesFilter =
            filter === "all" ||
            status === filter;

        return matchesSearch && matchesFilter;
    });

    const counts = {
        total: tasks.length,
        pending: tasks.filter(
            (task) => getTaskStatus(task) === "pending"
        ).length,
        inProgress: tasks.filter(
            (task) => getTaskStatus(task) === "in-progress"
        ).length,
        completed: tasks.filter(
            (task) => task.status === "completed"
        ).length,
        overdue: tasks.filter(
            (task) => getTaskStatus(task) === "overdue"
        ).length
    };

    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getPriorityClass = (priority) => {
        return `priority-${priority || "medium"}`;
    };

    return (
        <div className="employee-tasks-page">

            <Reveal>
                <div className="employee-tasks-header">
                    <div>
                        <span className="employee-page-eyebrow">
                            MY WORKSPACE
                        </span>

                        <h1>My Tasks</h1>

                        <p>
                            Manage your assigned work and track your progress.
                        </p>
                    </div>

                    <button
                        className="employee-refresh-button"
                        onClick={loadTasks}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>
            </Reveal>

            <div className="employee-task-stats">

                <AnimatedCard className="employee-task-stat">
                    <div className="employee-task-stat-icon blue">
                        <ClipboardList size={21} />
                    </div>

                    <div>
                        <span>Total Tasks</span>
                        <h2>{counts.total}</h2>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="employee-task-stat">
                    <div className="employee-task-stat-icon orange">
                        <Clock size={21} />
                    </div>

                    <div>
                        <span>Pending</span>
                        <h2>{counts.pending}</h2>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="employee-task-stat">
                    <div className="employee-task-stat-icon purple">
                        <Play size={21} />
                    </div>

                    <div>
                        <span>In Progress</span>
                        <h2>{counts.inProgress}</h2>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="employee-task-stat">
                    <div className="employee-task-stat-icon green">
                        <CheckCircle2 size={21} />
                    </div>

                    <div>
                        <span>Completed</span>
                        <h2>{counts.completed}</h2>
                    </div>
                </AnimatedCard>

                <AnimatedCard className="employee-task-stat">
                    <div className="employee-task-stat-icon red">
                        <AlertCircle size={21} />
                    </div>

                    <div>
                        <span>Overdue</span>
                        <h2>{counts.overdue}</h2>
                    </div>
                </AnimatedCard>

            </div>

            <Reveal>
                <div className="employee-task-toolbar">

                    <div className="employee-task-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="all">All Tasks</option>
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="submitted">Submitted</option>
                        <option value="completed">Completed</option>
                        <option value="overdue">Overdue</option>
                    </select>

                </div>
            </Reveal>

            {error && (
                <div className="employee-task-error">
                    <AlertCircle size={18} />
                    {error}

                    <button onClick={loadTasks}>
                        Try Again
                    </button>
                </div>
            )}

            {loading ? (
                <div className="employee-task-loading">
                    Loading your tasks...
                </div>
            ) : filteredTasks.length === 0 ? (
                <div className="employee-task-empty">
                    <ClipboardList size={42} />

                    <h3>No tasks found</h3>

                    <p>
                        Your assigned tasks will appear here.
                    </p>
                </div>
            ) : (

                <div className="employee-task-list">

                    {filteredTasks.map((task, index) => {
                        const status = getTaskStatus(task);
                        const savedProgress = getTaskProgress(task);
                        const displayedProgress =
                            progressDrafts[task._id] ?? savedProgress;
                        const savingProgress =
                            savingProgressFor === task._id;

                        return (
                            <motion.div
                                key={task._id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: Math.min(index * 0.04, 0.3)
                                }}
                                className="employee-task-card"
                            >

                                <div className="employee-task-card-top">

                                    <div>
                                        <span className="employee-task-type">
                                            {task.taskType === "onboarding"
                                                ? "ONBOARDING"
                                                : "WORK TASK"}
                                        </span>

                                        <h3>{task.title}</h3>
                                    </div>

                                    <span className={`employee-task-status status-${status}`}>
                                        {status.replace("-", " ")}
                                    </span>

                                </div>

                                <p className="employee-task-description">
                                    {task.description || "No description provided."}
                                </p>

                                <div className="employee-task-meta">

                                    <span className="employee-task-priority">
                                        <Flag size={15} />

                                        <span className={getPriorityClass(task.priority)}>
                                            {task.priority || "medium"}
                                        </span>
                                    </span>

                                    <span>
                                        <CalendarDays size={15} />
                                        Due: {formatDate(task.dueDate)}
                                    </span>

                                    <span>
                                        <Clock size={15} />
                                        Assigned: {formatDate(task.assignedAt)}
                                    </span>

                                    {task.submittedAt && (
                                        <span>
                                            <CheckCircle2 size={15} />
                                            Submitted: {formatDate(task.submittedAt)}
                                        </span>
                                    )}

                                </div>

                                <div className="employee-task-progress">
                                    <div className="employee-task-progress-heading">
                                        <strong>Task Progress</strong>
                                        <span>{displayedProgress}%</span>
                                    </div>

                                    <div
                                        className="employee-task-progress-track"
                                        role="progressbar"
                                        aria-label={`${task.title} progress`}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-valuenow={displayedProgress}
                                    >
                                        <span
                                            style={{
                                                width: `${displayedProgress}%`
                                            }}
                                        />
                                    </div>

                                    {task.status === "in-progress" && (
                                        <div className="employee-task-progress-controls">
                                            <input
                                                type="range"
                                                min={savedProgress}
                                                max="100"
                                                step="1"
                                                value={displayedProgress}
                                                onChange={(event) =>
                                                    setProgressDrafts((previous) => ({
                                                        ...previous,
                                                        [task._id]: Number(event.target.value)
                                                    }))
                                                }
                                                disabled={savingProgress}
                                                aria-label={`Set progress for ${task.title}`}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => saveProgress(task)}
                                                disabled={
                                                    savingProgress ||
                                                    displayedProgress <= savedProgress
                                                }
                                            >
                                                {savingProgress
                                                    ? "Saving..."
                                                    : "Save Progress"}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {task.submissionDetails && (
                                    <div className="employee-submission-info">
                                        <strong>Your submission:</strong>
                                        <p>{task.submissionDetails}</p>
                                    </div>
                                )}

                                <div className="employee-task-actions">

                                    {task.status === "pending" && (
                                        <button
                                            className="employee-start-task"
                                            onClick={() => startTask(task)}
                                        >
                                            <Play size={16} />
                                            Start Task
                                        </button>
                                    )}

                                    {task.status === "in-progress" && (
                                        <button
                                            className="employee-submit-task"
                                            onClick={() => setSelectedTask(task)}
                                        >
                                            <Send size={16} />
                                            Submit Task
                                        </button>
                                    )}

                                    {task.status === "submitted" && (
                                        <span className="employee-submitted-label">
                                            Awaiting review
                                        </span>
                                    )}

                                    {task.status === "completed" && (
                                        <span className="employee-completed-label">
                                            <CheckCircle2 size={16} />
                                            Completed
                                        </span>
                                    )}

                                </div>

                            </motion.div>
                        );
                    })}

                </div>
            )}

            {selectedTask && (
                <div className="employee-submit-modal-overlay">

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="employee-submit-modal"
                    >

                        <div className="employee-submit-modal-header">
                            <div>
                                <span>SUBMIT YOUR WORK</span>
                                <h2>{selectedTask.title}</h2>
                            </div>

                            <button
                                onClick={closeSubmissionModal}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={submitTask}>

                            <label>
                                Submission Details
                            </label>

                            <textarea
                                rows="6"
                                placeholder="Describe the work you completed..."
                                value={submissionDetails}
                                onChange={(e) =>
                                    setSubmissionDetails(e.target.value)
                                }
                                required
                            />

                            <div className="employee-submit-modal-actions">

                                <button
                                    type="button"
                                    className="employee-cancel-submit"
                                    onClick={closeSubmissionModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="employee-confirm-submit"
                                    disabled={submitting}
                                >
                                    <Send size={16} />

                                    {submitting
                                        ? "Submitting..."
                                        : "Submit Work"}
                                </button>

                            </div>

                        </form>

                    </motion.div>

                </div>
            )}

        </div>
    );
}

export default EmployeeTasks;