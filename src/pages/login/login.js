import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, Phone, ArrowRight } from "lucide-react";
import "./login.css";

const Login = () => {
    const navigate = useNavigate();

    const [loginInput, setLoginInput] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");

        if (!loginInput.trim()) {
            setError("Please enter your email or phone number.");
            return;
        }

        if (!password.trim()) {
            setError("Please enter your password.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://127.0.0.1:5000/api/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        login: loginInput.trim(),
                        password: password,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                setError(
                    data.message || "Invalid email/phone number or password."
                );
                setLoading(false);
                return;
            }

            // Store logged-in user's information
            localStorage.setItem("user_id", data.user_id);
            localStorage.setItem("user_name", data.user_name);
            localStorage.setItem("user_email", data.email || "");
            localStorage.setItem("is_logged_in", "true");

            setLoading(false);

            navigate("/profile");
        } catch (error) {
            console.error("Login error:", error);

            setError(
                "Unable to connect to the server. Please make sure the backend is running."
            );

            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            {/* Background decoration */}
            <div className="login-glow glow-one"></div>
            <div className="login-glow glow-two"></div>

            <div className="login-container">

                {/* Left branding section */}
                <div className="login-brand">

                    <div className="brand-logo">
                        E
                    </div>

                    <h1>
                        EDUSPHERE
                    </h1>

                    <p className="brand-tagline">
                        AI-POWERED PERSONALIZED
                        <br />
                        LEARNING PLATFORM
                    </p>

                    <div className="brand-message">
                        <h2>
                            Learn smarter.
                            <br />
                            Grow faster.
                        </h2>

                        <p>
                            Continue your learning journey with
                            personalized courses, intelligent roadmaps
                            and skill-based learning.
                        </p>
                    </div>

                    <div className="brand-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>

                </div>

                {/* Login section */}
                <div className="login-card">

                    <div className="login-heading">

                        <span className="welcome">
                            WELCOME BACK
                        </span>

                        <h2>
                            Sign in to Edusphere
                        </h2>

                        <p>
                            Access your personalized learning dashboard.
                        </p>

                    </div>

                    <form onSubmit={handleLogin}>

                        {/* Email / Phone */}
                        <div className="input-group">

                            <label>
                                Email or Phone Number
                            </label>

                            <div className="input-wrapper">

                                <Mail
                                    className="input-icon"
                                    size={20}
                                />

                                <input
                                    type="text"
                                    placeholder="Enter your email or phone number"
                                    value={loginInput}
                                    onChange={(e) =>
                                        setLoginInput(e.target.value)
                                    }
                                    autoComplete="username"
                                />

                            </div>

                        </div>

                        {/* Password */}
                        <div className="input-group">

                            <div className="password-label-row">

                                <label>
                                    Password
                                </label>

                                <button
                                    type="button"
                                    className="forgot-button"
                                    onClick={() =>
                                        alert(
                                            "Password recovery will be available soon."
                                        )
                                    }
                                >
                                    Forgot password?
                                </button>

                            </div>

                            <div className="input-wrapper">

                                <Lock
                                    className="input-icon"
                                    size={20}
                                />

                                <input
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
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={20} />
                                    ) : (
                                        <Eye size={20} />
                                    )}
                                </button>

                            </div>

                        </div>

                        {/* Error */}
                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        {/* Login button */}
                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="login-loading">
                                    Signing in...
                                </span>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>

                    </form>

                    {/* Register */}
                    <div className="register-section">

                        <span>
                            New to Edusphere?
                        </span>

                       <button
                                type="button"
                                 onClick={() => navigate("/register")}
                                     >
                                       Create an account
                    </button>

                    </div>

                    <div className="secure-login">

                        <Lock size={14} />

                        <span>
                            Your account information is securely protected
                        </span>

                    </div>

                </div>

            </div>

            <div className="login-footer">
                © {new Date().getFullYear()} Edusphere ·
                AI-Powered Personalized Learning
            </div>

        </div>
    );
};

export default Login;