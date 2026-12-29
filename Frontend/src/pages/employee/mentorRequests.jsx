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
import "./mentorRequests.css";

const MentorRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("all");

    const [replies, setReplies] = useState({});
    const [submittingId, setSubmittingId] = useState(null);
    const [success, setSuccess] = useState("");

    const fetchRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                "/help/mentor-requests"
            );

            const data = response.data;

            setRequests(
                data.helpRequests ||
                data.requests ||
                data.mentorRequests ||
                []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load mentor requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleReply = async (requestId) => {
        const mentorReply = replies[requestId]?.trim();

        if (!mentorReply) {
            setError("Please enter a reply before submitting.");
            return;
        }

        try {
            setSubmittingId(requestId);
            setError("");
            setSuccess("");

            await API.patch(
                `/help/reply/${requestId}`,
                { mentorReply }
            );

            setReplies((previous) => ({
                ...previous,
                [requestId]: ""
            }));

            setSuccess("Your reply has been sent successfully.");

            await fetchRequests();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to send your reply."
            );
        } finally {
            setSubmittingId(null);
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

    const filteredRequests = requests.filter((request) => {
        if (filter === "pending") {
            return !request.mentorReply;
        }

        if (filter === "replied") {
            return Boolean(request.mentorReply);
        }

        return true;
    });

    const pendingCount = requests.filter(
        (request) => !request.mentorReply
    ).length;

    const repliedCount = requests.filter(
        (request) => Boolean(request.mentorReply)
    ).length;

    const getEmployeeName = (employee) => {
        if (!employee) return "Employee";

        if (typeof employee === "object") {
            return employee.name || "Employee";
        }

        return "Employee";
    };

    const getTaskTitle = (task) => {
        if (!task) return "Task";

        if (typeof task === "object") {
            return task.title || "Task";
        }

        return "Task";
    };

    return (
        <div className="mentor-requests-page">

            {/* Header */}

            <div className="mentor-requests-header">
                <div>
                    <span className="mentor-page-label">
                        MENTOR WORKSPACE
                    </span>

                    <h1>Mentor Requests</h1>

                    <p>
                        Support your assigned employees and guide them
                        through their challenges.
                    </p>
                </div>

                <button
                    className="mentor-refresh-btn"
                    onClick={fetchRequests}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Alerts */}

            {error && (
                <div className="mentor-alert error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="mentor-alert success">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            {/* Statistics */}

            <div className="mentor-stats-grid">

                <div className="mentor-stat-card">
                    <div className="mentor-stat-icon">
                        <MessageCircle />
                    </div>

                    <div>
                        <h3>{requests.length}</h3>
                        <p>Total Requests</p>
                    </div>
                </div>

                <div className="mentor-stat-card">
                    <div className="mentor-stat-icon pending">
                        <Clock />
                    </div>

                    <div>
                        <h3>{pendingCount}</h3>
                        <p>Pending Replies</p>
                    </div>
                </div>

                <div className="mentor-stat-card">
                    <div className="mentor-stat-icon replied">
                        <CheckCircle />
                    </div>

                    <div>
                        <h3>{repliedCount}</h3>
                        <p>Replied Requests</p>
                    </div>
                </div>

            </div>

            {/* Filters */}

            <div className="mentor-toolbar">

                <div className="mentor-filters">

                    {["all", "pending", "replied"].map((item) => (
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

            </div>

            {/* Requests */}

            {loading ? (

                <div className="mentor-empty-state">
                    Loading mentor requests...
                </div>

            ) : filteredRequests.length === 0 ? (

                <div className="mentor-empty-state">
                    <MessageCircle size={36} />

                    <h3>No requests found</h3>

                    <p>
                        Employee help requests will appear here.
                    </p>
                </div>

            ) : (

                <div className="mentor-request-list">

                    {filteredRequests.map((request) => (

                        <div
                            className="mentor-request-card"
                            key={request._id}
                        >

                            {/* Employee Information */}

                            <div className="mentor-request-header">

                                <div className="mentor-employee-info">
                                    <div className="mentor-avatar">
                                        <UserRound />
                                    </div>

                                    <div>
                                        <h3>
                                            {getEmployeeName(
                                                request.newEmployeeId
                                            )}
                                        </h3>

                                        <span>
                                            Employee Help Request
                                        </span>
                                    </div>
                                </div>

                                <span
                                    className={`mentor-request-status ${
                                        request.mentorReply
                                            ? "replied"
                                            : "pending"
                                    }`}
                                >
                                    {request.mentorReply
                                        ? "Replied"
                                        : "Pending"}
                                </span>

                            </div>

                            {/* Task */}

                            <div className="mentor-task-info">
                                <ClipboardList size={17} />

                                <span>
                                    {getTaskTitle(request.taskId)}
                                </span>
                            </div>

                            {/* Problem */}

                            <div className="mentor-problem-box">
                                <span>Employee's Problem</span>

                                <p>{request.reason}</p>
                            </div>

                            {/* Existing Reply */}

                            {request.mentorReply && (

                                <div className="mentor-existing-reply">

                                    <div className="mentor-existing-reply-heading">
                                        <CheckCircle size={17} />
                                        Your Reply
                                    </div>

                                    <p>{request.mentorReply}</p>

                                    {request.repliedAt && (
                                        <span>
                                            Replied: {formatDate(
                                                request.repliedAt
                                            )}
                                        </span>
                                    )}

                                </div>

                            )}

                            {/* Reply Form */}

                            {!request.mentorReply && (

                                <div className="mentor-reply-form">

                                    <label>
                                        Write Your Guidance
                                    </label>

                                    <textarea
                                        rows="4"
                                        placeholder="Explain how you can help this employee..."
                                        value={
                                            replies[request._id] || ""
                                        }
                                        onChange={(e) =>
                                            setReplies((previous) => ({
                                                ...previous,
                                                [request._id]: e.target.value
                                            }))
                                        }
                                        maxLength={1000}
                                    />

                                    <div className="mentor-reply-actions">

                                        <span>
                                            {(replies[request._id] || "").length}/1000
                                        </span>

                                        <button
                                            onClick={() =>
                                                handleReply(request._id)
                                            }
                                            disabled={
                                                submittingId === request._id
                                            }
                                        >
                                            <Send size={15} />

                                            {submittingId === request._id
                                                ? "Sending..."
                                                : "Send Reply"}
                                        </button>

                                    </div>

                                </div>

                            )}

                            {/* Date */}

                            <div className="mentor-request-date">
                                <Clock size={13} />

                                Received: {formatDate(request.createdAt)}
                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
};

export default MentorRequests;