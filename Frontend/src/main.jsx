import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import App from "./App";

import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";

import ToastContainer from "./components/common/toastContainer";

import "./index.css";
import "./App.css";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <BrowserRouter>

            <AuthProvider>

                <NotificationProvider>

                    <App />

                    <ToastContainer />

                </NotificationProvider>

            </AuthProvider>

        </BrowserRouter>
    </React.StrictMode>
);