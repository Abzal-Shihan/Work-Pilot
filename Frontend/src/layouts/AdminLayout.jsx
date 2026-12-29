import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
    LayoutDashboard,
    Users,
    ClipboardList,
    UserCheck,
    MessageSquare,
    Bell,
    BarChart3,
    Menu,
    X,
    LogOut,
    Search
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import NotificationPermissionButton from "../components/common/notificationPermissionButton";

import "./AdminLayout.css";

const navigation = [
    {
        name: "Overview",
        path: "/admin/dashboard",
        icon: LayoutDashboard
    },
    {
        name: "Employees",
        path: "/admin/employees",
        icon: Users
    },
    {
        name: "Tasks",
        path: "/admin/tasks",
        icon: ClipboardList
    },
    {
        name: "Mentors",
        path: "/admin/mentors",
        icon: UserCheck
    },
    {
        name: "Help Requests",
        path: "/admin/help",
        icon: MessageSquare
    },
    {
        name: "Notifications",
        path: "/admin/notifications",
        icon: Bell
    },
    {
        name: "Reports",
        path: "/admin/reports",
        icon: BarChart3
    }
];

function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="admin-layout">

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside
                className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}
                id="admin-sidebar"
            >

                <div className="sidebar-brand">
                    <h2>
                        Work<span>Pilot</span>
                    </h2>

                    <p>Assign. Track. Achieve.</p>
                </div>

                <div className="sidebar-section-label">
                    WORKSPACE
                </div>

                <nav className="sidebar-navigation">

                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                                onClick={() => setSidebarOpen(false)}
                            >
                                <Icon size={19} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}

                </nav>

                <div className="sidebar-bottom">

                    <div className="sidebar-user">
                        <div className="user-avatar">
                            {user?.name?.charAt(0).toUpperCase() || "A"}
                        </div>

                        <div className="sidebar-user-info">
                            <strong>{user?.name || "Administrator"}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>

                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>

                </div>

            </aside>

            <main className="admin-main">

                <header className="admin-topbar">

                    <div className="topbar-left">

                        <button
                            className="mobile-menu-button"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
                            aria-expanded={sidebarOpen}
                            aria-controls="admin-sidebar"
                        >
                            {sidebarOpen ? <X /> : <Menu />}
                        </button>

                        <div>
                            <h3>Admin Workspace</h3>
                            <p>Manage your organisation efficiently</p>
                        </div>

                    </div>

                    <div className="topbar-right">

                        <div className="topbar-search">
                            <Search size={17} />

                            <input
                                type="text"
                                placeholder="Search..."
                                aria-label="Search"
                            />
                        </div>

                        <NotificationPermissionButton />

                        <div className="topbar-profile">
                            <div className="user-avatar">
                                {user?.name?.charAt(0).toUpperCase() || "A"}
                            </div>
                        </div>

                    </div>

                </header>

                <motion.div
                    className="admin-content"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                >
                    <Outlet />
                </motion.div>

            </main>

        </div>
    );
}

export default AdminLayout;