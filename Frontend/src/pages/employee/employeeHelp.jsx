import { useEffect, useState } from "react";
import {
    MessageCircle,
    Send,
    Clock,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    UserRound,
    ClipboardList
} from "lucide-react";

import API from "../../services/api";
import ProfileAvatar from "../../components/common/profileAvatar";
import "./employeeHelp.css";

const EmployeeHelp = () => {
    const [requests, setRequests] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [mentor, setMentor] = useState(null);

    const [selectedTask, setSelectedTask] = useState("");
    const [reason, setReason] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [requestsResponse, tasksResponse, mentorResponse] =
                await Promise.all([
                    API.get("/help/my-requests"),
                    API.get("/tasks/my-tasks"),
                    API.get("/employees/me/mentor")
                ]);

            setRequests(
                requestsResponse.data.helpRequests ||
                requestsResponse.data.requests ||
                []
            );

            setTasks(
                tasksResponse.data.tasks || []
            );
            setMentor(mentorResponse.data.mentor || null);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load help requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const submitHelpRequest = async (e) => {
        e.preventDefault();

        if (!selectedTask || !reason.trim()) {
            setError("Please select a task and explain your problem.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            await API.post("/help/report", {
                taskId: selectedTask,
                reason: reason.trim()
            });

            setSuccess(
                "Your help request has been sent to your mentor."
            );

            setSelectedTask("");
            setReason("");

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit your help request."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getTaskTitle = (task) => {
        if (!task) return "Task";

        return typeof task === "object"
            ? task.title || "Task"
            : "Task";
    };

    const formatMentorDate = (date) => (
        date
            ? new Date(date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            })
            : "Not available"
    );

    return (
        <div className="employee-help-page">

            {/* Header */}

            <div className="employee-help-header">

                <div>
                    <span className="employee-help-label">
                        SUPPORT CENTRE
                    </span>

                    <h1>Help & Mentor</h1>

                    <p>
                        Need assistance? Contact your assigned mentor.
                    </p>
                </div>

                <button
                    className="help-refresh-btn"
                    onClick={fetchData}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {/* Messages */}

            {error && (
                <div className="help-alert error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="help-alert success">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            <section className="employee-mentor-card" aria-labelledby="mentor-profile-title">
                {loading ? (
                    <p className="employee-mentor-loading">Loading your mentor profile...</p>
                ) : mentor ? (
                    <>
                        <ProfileAvatar
                            name={mentor.name}
                            photoUrl={mentor.profilePhoto}
                            className="employee-mentor-avatar"
                        />

                        <div className="employee-mentor-details">
                            <span className="employee-mentor-label">YOUR ASSIGNED MENTOR</span>
                            <h2 id="mentor-profile-title">{mentor.name}</h2>
                            <a href={`mailto:${mentor.email}`}>{mentor.email}</a>
                            <p>Joined {formatMentorDate(mentor.dateOfJoining)}</p>
                        </div>
                    </>
                ) : (
                    <div className="employee-mentor-unassigned">
                        <UserRound size={23} />
                        <div>
                            <h2 id="mentor-profile-title">Your mentor</h2>
                            <p>
                                A mentor has not been assigned yet. Their profile will appear here once they are assigned.
                            </p>
                        </div>
                    </div>
                )}
            </section>

            {/* Help Request Form */}

            <div className="help-form-card">

                <div className="help-section-heading">
                    <div className="help-heading-icon">
                        <MessageCircle />
                    </div>

                    <div>
                        <h2>Report a Problem</h2>
                        <p>
                            Tell your mentor where you need assistance.
                        </p>
                    </div>
                </div>

                <form onSubmit={submitHelpRequest}>

                    <div className="help-form-group">

                        <label htmlFor="help-task">
                            Select Task
                        </label>

                        <select
                            id="help-task"
                            value={selectedTask}
                            onChange={(e) =>
                                setSelectedTask(e.target.value)
                            }
                        >
                            <option value="">
                                Choose a task
                            </option>

                            {tasks.map((task) => (
                                <option
                                    key={task._id}
                                    value={task._id}
                                >
                                    {task.title}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="help-form-group">

                        <label htmlFor="help-reason">
                            Explain Your Problem
                        </label>

                        <textarea
                            id="help-reason"
                            rows="5"
                            placeholder="Describe what you are struggling with..."
                            value={reason}
                            onChange={(e) =>
                                setReason(e.target.value)
                            }
                            maxLength={1000}
                        />

                        <span className="help-character-count">
                            {reason.length}/1000 characters
                        </span>

                    </div>

                    <button
                        type="submit"
                        className="help-submit-btn"
                        disabled={submitting}
                    >
                        <Send size={16} />

                        {submitting
                            ? "Sending..."
                            : "Send to Mentor"}
                    </button>

                </form>

            </div>

            {/* Previous Requests */}

            <div className="help-history-section">

                <div className="help-history-heading">
                    <div>
                        <h2>My Help Requests</h2>
                        <p>
                            Track your conversations with your mentor.
                        </p>
                    </div>

                    <span className="help-request-count">
                        {requests.length} Requests
                    </span>
                </div>

                {loading ? (

                    <div className="help-empty-state">
                        Loading requests...
                    </div>

                ) : requests.length === 0 ? (

                    <div className="help-empty-state">
                        <MessageCircle size={35} />

                        <h3>No help requests yet</h3>

                        <p>
                            Your submitted requests will appear here.
                        </p>
                    </div>

                ) : (

                    <div className="help-request-list">

                        {requests.map((request) => (

                            <div
                                className="help-request-card"
                                key={request._id}
                            >

                                <div className="help-request-top">

                                    <div className="help-request-task">
                                        <ClipboardList size={18} />

                                        <h3>
                                            {getTaskTitle(request.taskId)}
                                        </h3>
                                    </div>

                                    <span
                                        className={`help-status ${
                                            request.isResolved
                                                ? "resolved"
                                                : "waiting"
                                        }`}
                                    >
                                        {request.isResolved
                                            ? "Resolved"
                                            : "Waiting for reply"}
                                    </span>

                                </div>

                                <div className="help-reason-box">
                                    <span>Your Problem</span>

                                    <p>{request.reason}</p>
                                </div>

                                {request.mentorReply ? (

                                    <div className="mentor-reply-box">

                                        <div className="mentor-reply-heading">
                                            <UserRound size={17} />
                                            <strong>Mentor's Reply</strong>
                                        </div>

                                        <p>{request.mentorReply}</p>

                                        {request.repliedAt && (
                                            <span>
                                                {formatDate(request.repliedAt)}
                                            </span>
                                        )}

                                    </div>

                                ) : (

                                    <div className="mentor-waiting">
                                        <Clock size={16} />
                                        Waiting for your mentor to respond.
                                    </div>

                                )}

                                <div className="help-request-date">
                                    <Clock size={13} />
                                    Submitted: {formatDate(request.createdAt)}
                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
};

export default EmployeeHelp;