import { lazy, Suspense } from "react";

import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

const Login = lazy(() => import("./pages/auth/Login"));

const AdminLayout = lazy(
    () => import("./layouts/AdminLayout")
);

const AdminDashboard = lazy(
    () => import("./pages/admin/adminDashboard")
);

const Employees = lazy(
    () => import("./pages/admin/employees")
);

const Mentors = lazy(
    () => import("./pages/admin/mentors")
);

const EmployeeDashboard = lazy(
    () => import("./pages/employee/employeeDashboard")
);

const Tasks = lazy(
    () => import("./pages/admin/tasks")
);

const HelpRequests = lazy(
    () => import("./pages/admin/helpRequests")
);

const Notifications = lazy(
    () => import("./pages/admin/notifications")
);

const Reports = lazy(
    () => import("./pages/admin/reports")
);

const EmployeeLayout = lazy(
    () => import("./layouts/EmployeeLayout")
);

const EmployeeTasks = lazy(
    () => import("./pages/employee/employeeTasks")
);

const OnboardingChecklist = lazy(
    () => import("./pages/employee/onboardingChecklist")
);

const EmployeeNotifications = lazy(
    () => import("./pages/employee/employeeNotifications")
);

const EmployeeHelp = lazy(
    () => import("./pages/employee/employeeHelp")
);

const MentorRequests = lazy(
    () => import("./pages/employee/mentorRequests")
);

const PageLoader = () => (
    <div className="page-loader">
        <div className="loader-spinner"></div>
        <p>Loading WorkPilot...</p>
    </div>
);

function ProtectedRoute({ children, allowedRole }) {
    const { user } = useAuth();

    if (!localStorage.getItem("workpilot_token") || !user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRole && user.role !== allowedRole) {
        return (
            <Navigate
                to={
                    user.role === "admin"
                        ? "/admin/dashboard"
                        : "/employee/dashboard"
                }
                replace
            />
        );
    }

    return children;
}

function App() {
    const { user } = useAuth();

    const defaultRoute = user
        ? user.role === "admin"
            ? "/admin/dashboard"
            : "/employee/dashboard"
        : "/login";

    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>

                <Route
                    path="/"
                    element={<Navigate to={defaultRoute} replace />}
                />

                <Route
                    path="/login"
                    element={
                        user
                            ? <Navigate to={defaultRoute} replace />
                            : <Login />
                    }
                />

                {/* ADMIN ROUTES */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRole="admin">
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route
                        path="dashboard"
                        element={<AdminDashboard />}
                    />

                    <Route
                        path="employees"
                        element={<Employees />}
                    />

                    <Route
                        path="mentors"
                        element={<Mentors />}
                    />

                    <Route
                        path="tasks"
                        element={<Tasks />}
                    />

                    <Route
                       path="help"
                       element={<HelpRequests />}
                    />

                    <Route
                        path="notifications"
                        element={<Notifications />}
                    />

                    <Route
                        path="reports"
                        element={<Reports />}
                    />

                </Route>

                {/* EMPLOYEE ROUTES */}
               <Route
                    path="/employee"
                    element={
                    <ProtectedRoute allowedRole="employee">
                    <EmployeeLayout />
                    </ProtectedRoute>
                }
                >

                <Route
                    path="dashboard"
                    element={<EmployeeDashboard />}
                />

                 <Route
                    path="tasks"
                    element={<EmployeeTasks />}
                />

                 <Route
                     path="onboarding"
                     element={<OnboardingChecklist />}
                 />

                <Route
                    path="notifications"
                    element={<EmployeeNotifications />}
                />

                <Route path="help" element={<EmployeeHelp />} />

                <Route
                    path="mentor-requests"
                    element={<MentorRequests />}
                />

                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </Suspense>
    );
}

export default App;