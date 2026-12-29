import { useEffect, useState } from "react";

import {
    Plus,
    Search,
    ClipboardList,
    Clock,
    CheckCircle2,
    AlertCircle,
    X,
    CalendarDays,
    User,
    LoaderCircle,
    Eye
} from "lucide-react";

import { motion } from "framer-motion";

import API from "../../services/api";

import {
    Reveal,
    AnimatedCard
} from "../../components/common/animatedComponents";

import "./Tasks.css";


function Tasks() {

    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);

    const [selectedTask, setSelectedTask] = useState(null);
    const [reviewing, setReviewing] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        taskType: "work",
        assignedTo: "",
        priority: "medium",
        dueDate: ""
    });

    const minDueDate = new Date().toISOString().slice(0, 10);


    // ==========================================
    // LOAD TASKS AND EMPLOYEES
    // ==========================================

    const loadData = async () => {
    try {
        const [taskResponse, employeeResponse] = await Promise.all([
            API.get("/tasks"),
            API.get("/employees")
        ]);

        setError("");

        // Handle different backend response formats
        const taskData = taskResponse.data;

        const employeeData = employeeResponse.data;

        setTasks(
            Array.isArray(taskData)
                ? taskData
                : taskData.tasks || []
        );

        const employeeList = Array.isArray(employeeData)
            ? employeeData
            : employeeData.employees ||
              employeeData.data ||
              [];

        setEmployees(employeeList);

        console.log("Loaded employees:", employeeList);

    } catch (err) {
        console.error("Load tasks error:", err);

        setError(
            err.response?.data?.message ||
            "Unable to load tasks. Please try again."
        );

    } finally {
        setLoading(false);
    }
};

    useEffect(() => {
        loadData();
    }, []);


    // ==========================================
    // FORM CHANGE HANDLER
    // ==========================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        if (name === "assignedTo") {

            const selectedEmployee = employees.find(
                (employee) =>
                    String(employee.id) === value ||
                    `${employee.name} (${employee.email})` === value
            );

            setForm((prev) => ({
                ...prev,
                assignedTo: selectedEmployee
                    ? String(selectedEmployee.id)
                    : ""
            }));

            return;

        }

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));

    };


    // ==========================================
    // CREATE AND ASSIGN TASK
    // ==========================================

    const handleCreateTask = async (e) => {

        e.preventDefault();

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            // Find the selected employee.
            const selectedEmployee = employees.find(
                (employee) =>
                    String(employee.id) === String(form.assignedTo) ||
                    `${employee.name} (${employee.email})` === form.assignedTo
            );

            // Validate employee selection.
            if (!selectedEmployee?.id) {

                setError("Please select a valid employee.");

                return;

            }

            // Always send MongoDB employee ID.
            const taskData = {
                ...form,
                assignedTo: String(selectedEmployee.id)
            };

            console.log("Task submission data:", taskData);

            // Create task.
            await API.post("/tasks", taskData);

            setSuccess("Task assigned successfully!");

            // Reset form.
            setForm({
                title: "",
                description: "",
                taskType: "work",
                assignedTo: "",
                priority: "medium",
                dueDate: ""
            });

            setShowModal(false);

            // Refresh task list.
            await loadData();

        } catch (err) {

            console.error(
                "Task assignment error:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                "Unable to assign task. Please try again."
            );

        } finally {

            setSaving(false);

        }

    };


    // ==========================================
    // OPEN SUBMISSION REVIEW
    // ==========================================

    const handleReviewTask = (task) => {

        setSelectedTask(task);

    };


    // ==========================================
    // APPROVE SUBMITTED TASK
    // ==========================================

    const handleApproveTask = async () => {

        if (!selectedTask) return;

        try {

            setReviewing(true);

            setError("");
            setSuccess("");

            await API.patch(
                `/tasks/${selectedTask._id}/complete`
            );

            setSuccess(
                `"${selectedTask.title}" has been approved and completed!`
            );

            setSelectedTask(null);

            await loadData();

        } catch (err) {

            console.error(
                "Task approval error:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                "Unable to approve this task."
            );

        } finally {

            setReviewing(false);

        }

    };


    // ==========================================
    // FILTER TASKS
    // ==========================================

    const filteredTasks = tasks.filter((task) => {

        const matchesSearch =
            task.title?.toLowerCase().includes(search.toLowerCase()) ||
            task.assignedTo?.name?.toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
            filter === "all" || task.status === filter;

        return matchesSearch && matchesFilter;

    });


    // ==========================================
    // TASK STATUS
    // ==========================================

    const getStatus = (task) => {

        if (
            task.status !== "completed" &&
            task.dueDate &&
            new Date(task.dueDate).toISOString().slice(0, 10) <
                new Date().toISOString().slice(0, 10)
        ) {

            return "overdue";

        }

        return task.status;

    };


    // ==========================================
    // TASK STATISTICS
    // ==========================================

    const counts = {

        total: tasks.length,

        pending: tasks.filter(
            t => t.status === "pending"
        ).length,

        inProgress: tasks.filter(
            t => t.status === "in-progress"
        ).length,

        completed: tasks.filter(
            t => t.status === "completed"
        ).length

    };


    // ==========================================
    // DATE FORMATTER
    // ==========================================

    const formatDate = (date) => {

        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    };


    // ==========================================
    // PAGE UI
    // ==========================================

    return (

        <div className="tasks-page">

            {/* PAGE HEADING */}

            <Reveal>

                <div className="tasks-heading">

                    <div>

                        <span className="tasks-eyebrow">
                            WORK MANAGEMENT
                        </span>

                        <h1>Task Management</h1>

                        <p>
                            Create, assign and monitor employee tasks.
                        </p>

                    </div>

                    <button
                        className="create-task-btn"
                        onClick={() => {

                            setError("");
                            setSuccess("");

                            setShowModal(true);

                        }}
                    >

                        <Plus size={19} />

                        Create Task

                    </button>

                </div>

            </Reveal>


            {/* ERROR MESSAGE */}

            {error && (

                <div className="tasks-alert error-alert">

                    <AlertCircle size={18} />

                    {error}

                </div>

            )}


            {/* SUCCESS MESSAGE */}

            {success && (

                <div className="tasks-alert success-alert">

                    <CheckCircle2 size={18} />

                    {success}

                </div>

            )}


            {/* TASK STATISTICS */}

            <div className="task-stat-grid">

                {[
                    {
                        label: "Total Tasks",
                        value: counts.total,
                        icon: ClipboardList
                    },
                    {
                        label: "Pending",
                        value: counts.pending,
                        icon: Clock
                    },
                    {
                        label: "In Progress",
                        value: counts.inProgress,
                        icon: AlertCircle
                    },
                    {
                        label: "Completed",
                        value: counts.completed,
                        icon: CheckCircle2
                    }
                ].map((item) => {

                    const Icon = item.icon;

                    return (

                        <AnimatedCard
                            className="task-stat-card"
                            key={item.label}
                        >

                            <div className="task-stat-icon">

                                <Icon size={21} />

                            </div>

                            <div>

                                <p>{item.label}</p>

                                <h2>{item.value}</h2>

                            </div>

                        </AnimatedCard>

                    );

                })}

            </div>


            {/* TASK TABLE */}

            <Reveal>

                <div className="tasks-table-card">

                    <div className="tasks-table-header">

                        <div>

                            <h2>All Tasks</h2>

                            <p>
                                Monitor assigned employee work.
                            </p>

                        </div>


                        {/* SEARCH AND FILTER */}

                        <div className="tasks-controls">

                            <div className="tasks-search">

                                <Search size={17} />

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

                                <option value="all">
                                    All Status
                                </option>

                                <option value="pending">
                                    Pending
                                </option>

                                <option value="in-progress">
                                    In Progress
                                </option>

                                <option value="submitted">
                                    Submitted
                                </option>

                                <option value="completed">
                                    Completed
                                </option>

                            </select>

                        </div>

                    </div>


                    {/* LOADING */}

                    {loading ? (

                        <div className="tasks-loading">

                            <LoaderCircle
                                className="spin-icon"
                                size={30}
                            />

                            <p>Loading tasks...</p>

                        </div>

                    ) : filteredTasks.length === 0 ? (

                        /* EMPTY STATE */

                        <div className="tasks-empty">

                            <ClipboardList size={42} />

                            <h3>No tasks found</h3>

                            <p>
                                Create a task or change your search filter.
                            </p>

                        </div>

                    ) : (

                        /* TASK TABLE */

                        <div className="tasks-table-wrapper">

                            <table className="tasks-table">

                                <thead>

                                    <tr>

                                        <th>Task</th>

                                        <th>Assigned To</th>

                                        <th>Type</th>

                                        <th>Priority</th>

                                        <th>Progress</th>

                                        <th>Due Date</th>

                                        <th>Submitted</th>

                                        <th>Status</th>

                                        <th>Actions</th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredTasks.map((task) => {

                                        const status = getStatus(task);
                                        const progress =
                                            task.status === "completed"
                                                ? 100
                                                : Number(task.progress) || 0;

                                        return (

                                            <tr key={task._id}>

                                                <td data-label="Task">

                                                    <div className="task-title-cell">

                                                        <strong>
                                                            {task.title}
                                                        </strong>

                                                        <span>
                                                            {task.description}
                                                        </span>

                                                    </div>

                                                </td>

                                                <td data-label="Assigned To">

                                                    <div className="task-employee">

                                                        <User size={15} />

                                                        {task.assignedTo?.name || "Employee"}

                                                    </div>

                                                </td>


                                                <td data-label="Type">

                                                    <span
                                                        className={`task-type ${task.taskType}`}
                                                    >

                                                        {task.taskType}

                                                    </span>

                                                </td>


                                                <td data-label="Priority">

                                                    <span
                                                        className={`task-priority ${task.priority}`}
                                                    >

                                                        {task.priority}

                                                    </span>

                                                </td>

                                                <td data-label="Progress">

                                                    <div className="admin-task-progress">

                                                        <div
                                                            className="admin-task-progress-track"
                                                            role="progressbar"
                                                            aria-label={`${task.title} progress`}
                                                            aria-valuemin={0}
                                                            aria-valuemax={100}
                                                            aria-valuenow={progress}
                                                        >
                                                            <span
                                                                style={{
                                                                    width: `${progress}%`
                                                                }}
                                                            />
                                                        </div>

                                                        <strong>{progress}%</strong>

                                                    </div>

                                                </td>


                                                <td data-label="Due Date">

                                                    <span className="task-date">

                                                        <CalendarDays size={14} />

                                                        {formatDate(task.dueDate)}

                                                    </span>

                                                </td>


                                                <td data-label="Submitted">

                                                    {formatDate(task.submittedAt)}

                                                </td>


                                                <td data-label="Status">

                                                    <span
                                                        className={`task-status ${status}`}
                                                    >

                                                        {status.replace("-", " ")}

                                                    </span>

                                                </td>


                                                {/* ACTIONS */}

                                                <td data-label="Actions">

                                                    {task.status === "submitted" ? (

                                                        <button
                                                            className="review-task-btn"
                                                            onClick={() => handleReviewTask(task)}
                                                        >

                                                            <Eye size={16} />

                                                            Review

                                                        </button>

                                                    ) : task.status === "completed" ? (

                                                        <span className="approved-label">

                                                            <CheckCircle2 size={15} />

                                                            Approved

                                                        </span>

                                                    ) : (

                                                        <span className="no-action-label">
                                                            —
                                                        </span>

                                                    )}

                                                </td>

                                            </tr>

                                        );

                                    })}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </Reveal>


            {/* ======================================
                SUBMISSION REVIEW MODAL
            ====================================== */}

            {selectedTask && (

                <div
                    className="task-modal-overlay"
                    onClick={() => {

                        if (!reviewing) {
                            setSelectedTask(null);
                        }

                    }}
                >

                    <motion.div
                        className="task-modal"
                        initial={{
                            opacity: 0,
                            scale: 0.95,
                            y: 15
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="task-modal-header">

                            <div>

                                <h2>Review Submission</h2>

                                <p>
                                    Check the employee's submitted work.
                                </p>

                            </div>


                            <button
                                type="button"
                                className="task-modal-close"
                                onClick={() => setSelectedTask(null)}
                                disabled={reviewing}
                            >

                                <X size={20} />

                            </button>

                        </div>


                        <div className="submission-review-content">

                            <div>

                                <label>Task Title</label>

                                <h3>{selectedTask.title}</h3>

                            </div>


                            <div>

                                <label>Employee</label>

                                <p>
                                    {selectedTask.assignedTo?.name || "Employee"}
                                </p>

                            </div>


                            <div>

                                <label>Task Description</label>

                                <p>{selectedTask.description}</p>

                            </div>


                            <div>

                                <label>Submitted Date</label>

                                <p>
                                    {formatDate(selectedTask.submittedAt)}
                                </p>

                            </div>


                            <div>

                                <label>Employee Submission Details</label>

                                <div className="submission-details-box">

                                    {selectedTask.submissionDetails ||
                                        "No submission details provided."}

                                </div>

                            </div>

                        </div>


                        <div className="task-modal-actions">

                            <button
                                type="button"
                                className="cancel-task-btn"
                                onClick={() => setSelectedTask(null)}
                                disabled={reviewing}
                            >

                                Close

                            </button>


                            <button
                                type="button"
                                className="approve-task-btn"
                                onClick={handleApproveTask}
                                disabled={reviewing}
                            >

                                {reviewing ? (

                                    <>

                                        <LoaderCircle
                                            size={17}
                                            className="spin-icon"
                                        />

                                        Approving...

                                    </>

                                ) : (

                                    <>

                                        <CheckCircle2 size={18} />

                                        Approve & Complete

                                    </>

                                )}

                            </button>

                        </div>

                    </motion.div>

                </div>

            )}


            {/* ======================================
                CREATE TASK MODAL
            ====================================== */}

            {showModal && (

                <div
                    className="task-modal-overlay"
                    onClick={() => {

                        if (!saving) {
                            setShowModal(false);
                        }

                    }}
                >

                    <motion.div
                        className="task-modal"
                        initial={{
                            opacity: 0,
                            scale: 0.95,
                            y: 15
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* MODAL HEADER */}

                        <div className="task-modal-header">

                            <div>

                                <h2>Create New Task</h2>

                                <p>
                                    Assign work or onboarding tasks.
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="task-modal-close"
                                disabled={saving}
                            >

                                <X size={20} />

                            </button>

                        </div>


                        {/* CREATE TASK FORM */}

                        <form onSubmit={handleCreateTask}>

                            {/* TASK TITLE */}

                            <label>

                                Task Title

                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    placeholder="Enter task title"
                                    required
                                />

                            </label>


                            {/* DESCRIPTION */}

                            <label>

                                Description

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Describe the task and instructions"
                                    rows="4"
                                    required
                                />

                            </label>


                            {/* TASK TYPE AND PRIORITY */}

                            <div className="task-form-row">

                                <label>

                                    Task Type

                                    <select
                                        name="taskType"
                                        value={form.taskType}
                                        onChange={handleChange}
                                    >

                                        <option value="work">
                                            Work Task
                                        </option>

                                        <option value="onboarding">
                                            Onboarding
                                        </option>

                                    </select>

                                </label>


                                <label>

                                    Priority

                                    <select
                                        name="priority"
                                        value={form.priority}
                                        onChange={handleChange}
                                    >

                                        <option value="low">
                                            Low
                                        </option>

                                        <option value="medium">
                                            Medium
                                        </option>

                                        <option value="high">
                                            High
                                        </option>

                                    </select>

                                </label>

                            </div>


                            {/* EMPLOYEE SELECTION */}

                            <label>

                                Assign Employee

                                <select
                                    name="assignedTo"
                                    value={form.assignedTo}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select employee
                                    </option>

                                    {employees
                                        .filter((employee) => employee.id)
                                        .map((employee) => (

                                            <option
                                                key={String(employee.id)}
                                                value={String(employee.id)}
                                            >

                                                {employee.name} ({employee.email})

                                            </option>

                                        ))}

                                </select>

                            </label>


                            {/* DUE DATE */}

                            <label>

                                Due Date

                                <input
                                    type="date"
                                    name="dueDate"
                                    value={form.dueDate}
                                    min={minDueDate}
                                    onChange={handleChange}
                                    required
                                />

                            </label>


                            {/* FORM BUTTONS */}

                            <div className="task-modal-actions">

                                <button
                                    type="button"
                                    className="cancel-task-btn"
                                    onClick={() => setShowModal(false)}
                                    disabled={saving}
                                >

                                    Cancel

                                </button>


                                <button
                                    type="submit"
                                    className="create-task-btn"
                                    disabled={saving}
                                >

                                    {saving ? (

                                        <>

                                            <LoaderCircle
                                                className="spin-icon"
                                                size={17}
                                            />

                                            Assigning...

                                        </>

                                    ) : (

                                        <>

                                            <Plus size={18} />

                                            Assign Task

                                        </>

                                    )}

                                </button>

                            </div>

                        </form>

                    </motion.div>

                </div>

            )}

        </div>

    );

}


export default Tasks;