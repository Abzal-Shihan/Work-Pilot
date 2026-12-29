import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Login() {
    const navigate = useNavigate();

    const { login, loading } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        const result = await login(email.trim(), password);

        if (!result.success) {
            setError(result.message);
            return;
        }

        if (result.user.role === "admin") {
            navigate("/admin/dashboard");
        } else if (result.user.role === "employee") {
            navigate("/employee/dashboard");
        } else {
            setError("Invalid account role.");
        }
    };

    return (
        <main className="login-page">

            {/* LEFT BRAND SECTION */}

            <section className="login-brand">

                <div className="brand-content">

                    <div className="brand-logo">
                        <span className="brand-work">Work</span>
                        <span className="brand-pilot">Pilot</span>
                    </div>

                    <div className="brand-message">

                        <span className="brand-label">
                            EMPLOYEE MANAGEMENT PLATFORM
                        </span>

                        <h1>
                            Better teamwork.
                            <br />
                            <span>Greater results.</span>
                        </h1>

                        <p>
                            Bring your people, tasks and progress
                            together in one organised workspace.
                        </p>

                    </div>

                    <div className="brand-footer">
                        <span>Assign.</span>
                        <span>Track.</span>
                        <span>Achieve.</span>
                    </div>

                </div>

            </section>

            {/* LOGIN SECTION */}

            <section className="login-section">

                <div className="login-container">

                    <div className="mobile-brand">
                        <span className="brand-work">Work</span>
                        <span className="brand-pilot">Pilot</span>
                    </div>

                    <div className="login-heading">

                        <div className="login-icon">
                            <ShieldCheck size={25} />
                        </div>

                        <span className="welcome-label">
                            WELCOME BACK
                        </span>

                        <h2>Sign in to WorkPilot</h2>

                        <p>
                            Enter your account details to access
                            your workspace.
                        </p>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="form-group">

                            <label htmlFor="email">
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                autoComplete="username"
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="password">
                                Password
                            </label>

                            <div className="password-wrapper">

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>

                            </div>

                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >

                            {loading ? (
                                "Signing in..."
                            ) : (
                                <>
                                    Sign in
                                    <ArrowRight size={19} />
                                </>
                            )}

                        </button>

                    </form>

                    <div className="login-security">
                        <ShieldCheck size={16} />
                        <span>
                            Secure access to your workspace
                        </span>
                    </div>

                    <p className="login-copyright">
                        © {new Date().getFullYear()} WorkPilot.
                        All rights reserved.
                    </p>

                </div>

            </section>

        </main>
    );
}

export default Login;