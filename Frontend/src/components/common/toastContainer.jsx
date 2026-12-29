import { AnimatePresence, motion } from "framer-motion";

import {
    Bell,
    CheckCircle,
    AlertCircle,
    MessageCircle,
    ClipboardList,
    X
} from "lucide-react";

import { useNotifications } from "../../context/NotificationContext";

import "./ToastContainer.css";

const getToastIcon = (type) => {
    switch (type) {
        case "task-assigned":
            return ClipboardList;

        case "task-submitted":
            return CheckCircle;

        case "task-approved":
        case "task-completed":
            return CheckCircle;

        case "employee-stuck":
            return AlertCircle;

        case "mentor-reply":
            return MessageCircle;

        default:
            return Bell;
    }
};

const ToastContainer = () => {
    const { toasts, removeToast } = useNotifications();

    return (
        <div className="toast-container">

            <AnimatePresence>
                {toasts.map((toast) => {
                    const Icon = getToastIcon(toast.type);

                    return (
                        <motion.div
                            key={toast.toastId}
                            className={`workpilot-toast toast-${toast.type}`}
                            initial={{ opacity: 0, x: 60, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 60, scale: 0.95 }}
                            transition={{ duration: 0.3 }}
                            layout
                        >

                            <div className="toast-icon">
                                <Icon size={22} />
                            </div>

                            <div className="toast-content">

                                <strong>
                                    {toast.type === "task-assigned"
                                        ? "New Task Assigned"
                                        : toast.type === "task-submitted"
                                        ? "Task Submitted"
                                        : toast.type === "task-approved"
                                        ? "Task Approved"
                                        : toast.type === "task-completed"
                                        ? "Task Completed"
                                        : toast.type === "employee-stuck"
                                        ? "Help Request Received"
                                        : toast.type === "mentor-reply"
                                        ? "New Mentor Reply"
                                        : "New Notification"}
                                </strong>

                                <p>{toast.message}</p>

                                <span>
                                    {new Date(toast.createdAt).toLocaleTimeString(
                                        [],
                                        {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        }
                                    )}
                                </span>

                            </div>

                            <button
                                className="toast-close"
                                onClick={() => removeToast(toast.toastId)}
                                aria-label="Close notification"
                            >
                                <X size={17} />
                            </button>

                        </motion.div>
                    );
                })}
            </AnimatePresence>

        </div>
    );
};

export default ToastContainer;