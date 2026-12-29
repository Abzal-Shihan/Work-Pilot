import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

const API_ORIGIN = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "");

export const getAssetUrl = (assetPath) => {
    if (!assetPath) return "";

    if (/^(https?:|data:)/i.test(assetPath) || !API_ORIGIN) {
        return assetPath;
    }

    return `${API_ORIGIN}${assetPath.startsWith("/") ? "" : "/"}${assetPath}`;
};

// Automatically attach JWT token to API requests
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("workpilot_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle unauthorized requests
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("workpilot_token");
            localStorage.removeItem("workpilot_user");
        }

        return Promise.reject(error);
    }
);

export default API;