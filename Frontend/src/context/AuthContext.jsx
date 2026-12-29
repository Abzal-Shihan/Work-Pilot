import { createContext, useContext, useState } from "react";
import API from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("workpilot_user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [loading, setLoading] = useState(false);

    // Login
    const login = async (email, password) => {
        try {
            setLoading(true);

            const response = await API.post("/auth/login", {
                email,
                password
            });

            const { token, user: userData } = response.data;

            localStorage.setItem("workpilot_token", token);
            localStorage.setItem(
                "workpilot_user",
                JSON.stringify(userData)
            );

            setUser(userData);

            return {
                success: true,
                user: userData
            };

        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    "Login failed. Please try again."
            };
        } finally {
            setLoading(false);
        }
    };

    // Logout
    const logout = () => {
        const token = localStorage.getItem("workpilot_token");

        if (
            token &&
            typeof navigator !== "undefined" &&
            "serviceWorker" in navigator
        ) {
            navigator.serviceWorker
                .getRegistration("/service-worker.js")
                .then((registration) =>
                    registration?.pushManager.getSubscription()
                )
                .then((subscription) => {
                    if (!subscription) return null;

                    return Promise.all([
                        API.delete("/notifications/push-subscription", {
                            data: { endpoint: subscription.endpoint },
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }),
                        subscription.unsubscribe()
                    ]);
                })
                .catch((error) => {
                    console.error(
                        "Could not remove browser push subscription:",
                        error
                    );
                });
        }

        localStorage.removeItem("workpilot_token");
        localStorage.removeItem("workpilot_user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                isAuthenticated: !!user
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    return useContext(AuthContext);
};