import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState
} from "react";

import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import API from "../services/api";

const NotificationContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "");

export const NotificationProvider = ({ children }) => {
    const { user } = useAuth();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [toasts, setToasts] = useState([]);

    const [loadingNotifications, setLoadingNotifications] = useState(false);

    const socketRef = useRef(null);
    const toastTimers = useRef(new Map());

   // Add toast popup
   const showToast = (notification) => {
       const toastId = `${notification._id || Date.now()}-${Math.random()}`;

       const toast = {
           ...notification,
           toastId
       };

       setToasts((previous) => {
           if (previous.some((item) => item._id === notification._id)) {
               return previous;
           }

           return [...previous, toast];
       });

       const timer = setTimeout(() => removeToast(toastId), 5000);
       toastTimers.current.set(toastId, timer);
   };

    // Remove toast
    const removeToast = (toastId) => {
        const timer = toastTimers.current.get(toastId);

        if (timer) {
            clearTimeout(timer);
            toastTimers.current.delete(toastId);
        }

        setToasts((previous) =>
            previous.filter((toast) => toast.toastId !== toastId)
        );
    };

    // Fetch notifications from MongoDB
    const fetchNotifications = async (showExistingToasts = false) => {
        if (!user) return;

        try {
            setLoadingNotifications(true);

            const response = await API.get("/notifications/my-notifications");

            const data = response.data.notifications || [];

            setNotifications(data);

            setUnreadCount(
                response.data.unreadCount ??
                data.filter((item) => !item.isRead).length
            );

            // Show unread notifications received while offline
            if (showExistingToasts) {
                data
                    .filter((item) => !item.isRead)
                    .slice(0, 5)
                    .reverse()
                    .forEach(showToast);
            }

        } catch (error) {
            console.error("Failed to load notifications:", error);
        } finally {
            setLoadingNotifications(false);
        }
    };

    // Receive real-time notification
    const handleNewNotification = (notification) => {
        setNotifications((previous) => {
            if (previous.some((item) => item._id === notification._id)) {
                return previous;
            }

            return [notification, ...previous];
        });

        if (!notification.isRead) {
            setUnreadCount((previous) => previous + 1);
            showToast(notification);
        }
    };

    // Connect Socket.IO and fetch saved notifications
    useEffect(() => {
        if (!user) {
            socketRef.current?.disconnect();
            socketRef.current = null;

            setNotifications([]);
            setUnreadCount(0);
            setToasts([]);

            return;
        }

        let active = true;

        fetchNotifications(true);

        const token = localStorage.getItem("workpilot_token");

        if (!token || !SOCKET_URL) return;

        const socket = io(SOCKET_URL, {
            auth: { token },
            transports: ["websocket", "polling"]
        });

        socketRef.current = socket;

        socket.on("notification:new", (notification) => {
            if (active) {
                handleNewNotification(notification);
            }
        });

        socket.on("connect_error", (error) => {
            console.error("Notification socket error:", error.message);
        });

        return () => {
            active = false;
            socket.off("notification:new");
            socket.disconnect();

            if (socketRef.current === socket) {
                socketRef.current = null;
            }
        };
    }, [user?.id]);

    // Mark one notification as read
    const markAsRead = async (notificationId) => {
        try {
            await API.patch(`/notifications/${notificationId}/read`);

            setNotifications((previous) =>
                previous.map((item) =>
                    item._id === notificationId
                        ? { ...item, isRead: true }
                        : item
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));

        } catch (error) {
            console.error("Failed to mark notification as read:", error);
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            await API.patch("/notifications/mark-all-read");

            setNotifications((previous) =>
                previous.map((item) => ({
                    ...item,
                    isRead: true
                }))
            );

            setUnreadCount(0);

        } catch (error) {
            console.error("Failed to mark all notifications as read:", error);
        }
    };

    const enableDesktopNotifications = async () => {
        if (
            !("Notification" in window) ||
            !("serviceWorker" in navigator) ||
            !("PushManager" in window)
        ) {
            throw new Error(
                "Browser push is not supported by this browser."
            );
        }

        const permission = Notification.permission === "default"
            ? await Notification.requestPermission()
            : Notification.permission;

        if (permission !== "granted") {
            if (permission === "denied") {
                throw new Error(
                    "Notifications are blocked for this site. Allow them in your browser's site settings, then try again."
                );
            }

            return false;
        }

        const response = await API.get("/notifications/push-key");

        if (!response.data.enabled || !response.data.publicKey) {
            throw new Error(
                "Browser push is not configured on this server."
            );
        }

        await navigator.serviceWorker.register(
            "/service-worker.js"
        );
        const registration = await navigator.serviceWorker.ready;
        let subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
            const padding = "=".repeat(
                (4 - (response.data.publicKey.length % 4)) % 4
            );
            const base64 = (response.data.publicKey + padding)
                .replace(/-/g, "+")
                .replace(/_/g, "/");
            const keyBytes = window.atob(base64)
                .split("")
                .map((character) => character.charCodeAt(0));

            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: new Uint8Array(keyBytes)
            });
        }

        await API.put(
            "/notifications/push-subscription",
            subscription.toJSON()
        );

        return true;
    };

    // Cleanup toast timers
    useEffect(() => {
        return () => {
            toastTimers.current.forEach(clearTimeout);
            toastTimers.current.clear();
        };
    }, []);

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                toasts,
                loadingNotifications,
                showToast,
                removeToast,
                fetchNotifications,
                markAsRead,
                markAllAsRead,
                enableDesktopNotifications
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);

    if (!context) {
        throw new Error(
            "useNotifications must be used inside NotificationProvider"
        );
    }

    return context;
};