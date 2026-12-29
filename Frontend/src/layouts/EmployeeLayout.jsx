import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    ClipboardList,
    ClipboardCheck,
    Bell,
    MessageCircle,
    LogOut,
    Menu,
    X,
    BriefcaseBusiness,
    Users
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import NotificationPermissionButton from "../components/common/notificationPermissionButton";
import ProfileAvatar from "../components/common/profileAvatar";

import "./EmployeeLayout.css";

function EmployeeLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const navigation = [
        {
            name: "Dashboard",
            path: "/employee/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "My Tasks",
            path: "/employee/tasks",
            icon: ClipboardList
        },
        {
            name: "Notifications",
            path: "/employee/notifications",
            icon: Bell
        }
    ];

    if (user?.isNewEmployee) {
        navigation.push({
            name: "Onboarding",
            path: "/employee/onboarding",
            icon: ClipboardCheck
        });

        navigation.push({
            name: "Help & Mentor",
            path: "/employee/help",
            icon: MessageCircle
        });
    }

    if (user?.isMentorEligible) {
        navigation.push({
            name: "Mentor Requests",
            path: "/employee/mentor-requests",
            icon: Users
        });
    }

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="employee-layout">

            {sidebarOpen && (
                <div
                    className="employee-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside
                className={`employee-sidebar ${
                    sidebarOpen ? "employee-sidebar-open" : ""
                }`}
                id="employee-sidebar"
            >

                <div className="employee-brand">
                    <div>
                        <h2>WorkPilot</h2>
                        <span>EMPLOYEE WORKSPACE</span>
                    </div>

                    <button
                        className="employee-close-sidebar"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close navigation menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="employee-sidebar-section">

                    <p className="employee-sidebar-label">
                        WORKSPACE
                    </p>

                    <nav className="employee-navigation">

                        {navigation.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    end
                                    onClick={() => setSidebarOpen(false)}
                                    className={({ isActive }) =>
                                        `employee-nav-link ${
                                            isActive ? "active" : ""
                                        }`
                                    }
                                >
                                    <Icon size={19} />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}

                    </nav>
                </div>

                <div className="employee-sidebar-bottom">

                    <div className="employee-sidebar-user">

                        <div className="employee-user-avatar">
                            <ProfileAvatar
                                name={user?.name}
                                photoUrl={user?.profilePhoto}
                                className="employee-user-avatar-image"
                            />
                        </div>

                        <div className="employee-user-info">
                            <strong>
                                {user?.name || "Employee"}
                            </strong>

                            <span>
                                {user?.isNewEmployee
                                    ? "New Employee"
                                    : user?.isMentorEligible
                                    ? "Eligible Mentor"
                                    : "Employee"}
                            </span>
                        </div>

                    </div>

                    <button
                        className="employee-logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>

                </div>

            </aside>

            <main className="employee-main">

                <header className="employee-topbar">

                    <button
                        className="employee-menu-button"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open navigation menu"
                        aria-expanded={sidebarOpen}
                        aria-controls="employee-sidebar"
                    >
                        <Menu size={23} />
                    </button>

                    <div className="employee-topbar-title">
                        <h3>Employee Workspace</h3>
                        <p>Manage your work and stay productive.</p>
                    </div>

                    <div className="employee-topbar-actions">
                        <NotificationPermissionButton />

                        <div className="employee-topbar-profile">
                            <BriefcaseBusiness size={19} />
                            <span>{user?.name || "Employee"}</span>
                        </div>
                    </div>

                </header>

                <div className="employee-page-content">
                    <Outlet />
                </div>

            </main>

        </div>
    );
}

export default EmployeeLayout;