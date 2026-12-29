import { useEffect, useState } from "react";
import {
    Search,
    MessageSquare,
    CheckCircle2,
    Clock,
    AlertCircle,
    User,
    X,
    LoaderCircle,
    RefreshCw
} from "lucide-react";

import { motion } from "framer-motion";
import API from "../../services/api";

import {
    Reveal,
    AnimatedCard
} from "../../components/common/animatedComponents";

import "./HelpRequests.css";

function HelpRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const [selectedRequest, setSelectedRequest] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/help/all");

            const data = response.data;

            const requestList =
                data.helpRequests ||
                data.requests ||
                data.messages ||
                [];

            setRequests(requestList);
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
        loadRequests();
    }, []);

    const handleResolve = async (requestId) => {
        try {
            setUpdatingId(requestId);
            setError("");
            setSuccess("");

            await API.patch(`/help/resolve/${requestId}`);

            setSuccess("Help request marked as resolved.");

            setSelectedRequest(null);

            await loadRequests();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to resolve this request."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const getName = (person, fallback = "Unknown") => {
        if (!person) return fallback;

        if (typeof person === "string") {
            return person;
        }

        return person.name || fallback;
    };

    const getTaskTitle = (task) => {
        if (!task) return "Task unavailable";

        if (typeof task === "string") {
            return "Task";
        }

        return task.title || "Task";
    };

    const filteredRequests = requests.filter((request) => {
        const employeeName = getName(request.newEmployeeId);
        const mentorName = getName(request.mentorId);
        const taskName = getTaskTitle(request.taskId);

        const matchesSearch = [
            employeeName,
            mentorName,
            taskName,
            request.reason
        ].some(value =>
            String(value || "")
                .toLowerCase()
                .includes(search.toLowerCase())
        );

        const matchesFilter =
            filter === "all" ||
            (filter === "resolved" && request.isResolved) ||
            (filter === "unresolved" && !request.isResolved);

        return matchesSearch && matchesFilter;
    });

    const counts = {
        total: requests.length,
        resolved: requests.filter(r => r.isResolved).length,
        unresolved: requests.filter(r => !r.isResolved).length
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="help-page">

            <Reveal>
                <div className="help-heading">
                    <div>
                        <span className="help-eyebrow">
                            EMPLOYEE SUPPORT
                        </span>

                        <h1>Help Requests</h1>

                        <p>
                            Monitor employee difficulties and mentor responses.
                        </p>
                    </div>

                    <button
                        className="help-refresh-btn"
                        onClick={loadRequests}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>
            </Reveal>

            {error && (
                <div className="help-alert help-error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="help-alert help-success">
                    <CheckCircle2 size={18} />
                    {success}
                </div>
            )}

            {/* Statistics */}

            <div className="help-stat-grid">

                {[
                    {
                        label: "Total Requests",
                        value: counts.total,
                        icon: MessageSquare
                    },
                    {
                        label: "Unresolved",
                        value: counts.unresolved,
                        icon: Clock
                    },
                    {
                        label: "Resolved",
                        value: counts.resolved,
                        icon: CheckCircle2
                    }
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <AnimatedCard
                            className="help-stat-card"
                            key={item.label}
                        >
                            <div className="help-stat-icon">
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

            {/* Requests */}

            <Reveal>
                <div className="help-content-card">

                    <div className="help-content-header">
                        <div>
                            <h2>All Help Requests</h2>
                            <p>
                                Review employee problems and mentor replies.
                            </p>
                        </div>

                        <div className="help-controls">

                            <div className="help-search">
                                <Search size={17} />

                                <input
                                    type="text"
                                    placeholder="Search requests..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            >
                                <option value="all">All Requests</option>
                                <option value="unresolved">Unresolved</option>
                                <option value="resolved">Resolved</option>
                            </select>

                        </div>
                    </div>

                    {loading ? (
                        <div className="help-loading">
                            <LoaderCircle className="help-spinner" size={30} />
                            <p>Loading help requests...</p>
                        </div>
                    ) : filteredRequests.length === 0 ? (
                        <div className="help-empty">
                            <MessageSquare size={42} />
                            <h3>No help requests found</h3>
                            <p>
                                Employee help requests will appear here.
                            </p>
                        </div>
                    ) : (

                        <div className="help-table-wrapper">

                            <table className="help-table">

                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Task</th>
                                        <th>Mentor</th>
                                        <th>Reported On</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredRequests.map((request) => (
                                        <tr key={request._id}>

                                            <td data-label="Employee">
                                                <div className="help-person">
                                                    <div className="help-avatar">
                                                        {getName(
                                                            request.newEmployeeId,
                                                            "E"
                                                        ).charAt(0).toUpperCase()}
                                                    </div>

                                                    <strong>
                                                        {getName(request.newEmployeeId)}
                                                    </strong>
                                                </div>
                                            </td>

                                            <td data-label="Task">
                                                {getTaskTitle(request.taskId)}
                                            </td>

                                            <td data-label="Mentor">
                                                {getName(request.mentorId)}
                                            </td>

                                            <td data-label="Reported On">
                                                {formatDate(request.createdAt)}
                                            </td>

                                            <td data-label="Status">
                                                <span
                                                    className={`help-status ${
                                                        request.isResolved
                                                            ? "resolved"
                                                            : "unresolved"
                                                    }`}
                                                >
                                                    {request.isResolved
                                                        ? "Resolved"
                                                        : "Unresolved"}
                                                </span>
                                            </td>

                                            <td data-label="Action">
                                                <button
                                                    className="help-view-btn"
                                                    onClick={() =>
                                                        setSelectedRequest(request)
                                                    }
                                                >
                                                    View Details
                                                </button>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>

                        </div>
                    )}

                </div>
            </Reveal>

            {/* Request Details Modal */}

            {selectedRequest && (
                <div
                    className="help-modal-overlay"
                    onClick={() => setSelectedRequest(null)}
                >
                    <motion.div
                        className="help-modal"
                        initial={{ opacity: 0, scale: 0.95, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="help-modal-header">
                            <div>
                                <span>REQUEST DETAILS</span>
                                <h2>Employee Support</h2>
                            </div>

                            <button
                                onClick={() => setSelectedRequest(null)}
                                className="help-close-btn"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="help-detail-grid">

                            <div>
                                <span>Employee</span>
                                <strong>
                                    <User size={15} />
                                    {getName(selectedRequest.newEmployeeId)}
                                </strong>
                            </div>

                            <div>
                                <span>Assigned Mentor</span>
                                <strong>
                                    <User size={15} />
                                    {getName(selectedRequest.mentorId)}
                                </strong>
                            </div>

                            <div>
                                <span>Related Task</span>
                                <strong>
                                    {getTaskTitle(selectedRequest.taskId)}
                                </strong>
                            </div>

                            <div>
                                <span>Reported On</span>
                                <strong>
                                    {formatDate(selectedRequest.createdAt)}
                                </strong>
                            </div>

                        </div>

                        <div className="help-detail-section">
                            <h3>Employee's Problem</h3>

                            <p>{selectedRequest.reason}</p>
                        </div>

                        <div className="help-detail-section mentor-reply-section">
                            <h3>Mentor's Reply</h3>

                            {selectedRequest.mentorReply ? (
                                <>
                                    <p>{selectedRequest.mentorReply}</p>

                                    {selectedRequest.repliedAt && (
                                        <span>
                                            Replied on: {formatDate(
                                                selectedRequest.repliedAt
                                            )}
                                        </span>
                                    )}
                                </>
                            ) : (
                                <p className="no-mentor-reply">
                                    The mentor has not replied yet.
                                </p>
                            )}
                        </div>

                        <div className="help-modal-footer">

                            <span
                                className={`help-status ${
                                    selectedRequest.isResolved
                                        ? "resolved"
                                        : "unresolved"
                                }`}
                            >
                                {selectedRequest.isResolved
                                    ? "Resolved"
                                    : "Unresolved"}
                            </span>

                            {!selectedRequest.isResolved && (
                                <button
                                    className="resolve-help-btn"
                                    disabled={updatingId === selectedRequest._id}
                                    onClick={() =>
                                        handleResolve(selectedRequest._id)
                                    }
                                >
                                    {updatingId === selectedRequest._id ? (
                                        <LoaderCircle
                                            className="help-spinner"
                                            size={17}
                                        />
                                    ) : (
                                        <CheckCircle2 size={17} />
                                    )}

                                    Mark as Resolved
                                </button>
                            )}

                        </div>

                    </motion.div>
                </div>
            )}

        </div>
    );
}

export default HelpRequests;