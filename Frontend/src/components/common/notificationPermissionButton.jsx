import { useEffect, useState } from "react";
import { BellRing, Check } from "lucide-react";
import { useNotifications } from "../../context/NotificationContext";

import "./notificationPermissionButton.css";

const NotificationPermissionButton = () => {
    const { enableDesktopNotifications } = useNotifications();

    const [enabled, setEnabled] = useState(false);
    const [enabling, setEnabling] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const checkSubscription = async () => {
            if (
                !("Notification" in window) ||
                Notification.permission !== "granted" ||
                !("serviceWorker" in navigator) ||
                !("PushManager" in window)
            ) {
                return;
            }

            try {
                const registration = await navigator.serviceWorker
                    .getRegistration("/service-worker.js");
                const subscription = await registration?.pushManager
                    .getSubscription();

                if (active) {
                    setEnabled(Boolean(subscription));
                }
            } catch (error) {
                console.error("Could not check browser push status:", error);
            }
        };

        checkSubscription();

        return () => {
            active = false;
        };
    }, []);

    const handleEnable = async () => {
        setEnabling(true);
        setError("");

        try {
            const result = await enableDesktopNotifications();
            setEnabled(result);

            if (!result) {
                setError(
                    "Notification permission was not granted. Allow notifications for this site and try again."
                );
            }
        } catch (error) {
            console.error("Could not enable browser push:", error);
            setError(error.message || "Could not enable browser push.");
        } finally {
            setEnabling(false);
        }
    };

    if (!("Notification" in window)) {
        return null;
    }

    return (
        <div className="notification-permission-control">
            <button
                type="button"
                onClick={handleEnable}
                disabled={enabled || enabling}
                className="notification-permission-button"
            >
                {enabled ? <Check size={17} /> : <BellRing size={17} />}

                {enabled
                    ? "Browser Push Enabled"
                    : enabling
                        ? "Enabling..."
                        : "Enable Browser Push"}
            </button>
            {error && (
                <span
                    className="notification-permission-error"
                    role="alert"
                >
                    {error}
                </span>
            )}
        </div>
    );
};

export default NotificationPermissionButton;