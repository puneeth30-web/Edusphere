import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ArrowLeft,
} from "lucide-react";
import "./login.css";

const Register = () => {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!name.trim()) {
            setError("Please enter your name.");
            return;
        }

        if (!email.trim() && !phone.trim()) {
            setError("Please enter your email or phone number.");
            return;
        }

        if (email.trim()) {
            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email.trim())) {
                setError("Please enter a valid email address.");
                return;
            }
        }

        if (phone.trim()) {
            if (!/^\d{10,15}$/.test(phone.trim())) {
                setError(
                    "Please enter a valid phone number."
                );
                return;
            }
        }

        if (password.length < 6) {
            setError(
                "Password must contain at least 6 characters."
            );
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://127.0.0.1:5000/api/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: name.trim(),
                        email: email.trim(),
                        phone: phone.trim(),
                        password: password,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                setError(
                    data.message ||
                        "Unable to create your account."
                );

                setLoading(false);
                return;
            }

            setSuccess(
                "Account created successfully! Redirecting to login..."
            );

            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (error) {
            console.error("Registration error:", error);

            setError(
                "Unable to connect to the server. Please make sure the backend is running."
            );

            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-glow glow-one"></div>
            <div className="login-glow glow-two"></div>

            <div className="login-container">

                {/* BRANDING */}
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
                            Start your
                            <br />
                            learning journey.
                        </h2>

                        <p>
                            Create your Edusphere account and
                            unlock personalized learning,
                            intelligent roadmaps and
                            skill-based courses.
                        </p>

                    </div>

                    <div className="brand-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>

                </div>

                {/* REGISTER CARD */}
                <div className="login-card">

                 
<button
  type="button"
  className="back-to-login-btn"
  onClick={() => navigate("/login")}
>
  <ArrowLeft size={17} />
  Back to login
</button>


                    <div className="login-heading">

                        <span className="welcome">
                            GET STARTED
                        </span>

                        <h2>
                            Create your account
                        </h2>

                        <p>
                            Join Edusphere and start learning smarter.
                        </p>

                    </div>

                    <form onSubmit={handleRegister}>

                        {/* NAME */}
                        <div className="input-group">

                            <label>
                                Full Name
                            </label>

                            <div className="input-wrapper">

                                <User
                                    className="input-icon"
                                    size={20}
                                />

                                <input
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                        {/* EMAIL */}
                        <div className="input-group">

                            <label>
                                Email Address
                            </label>

                            <div className="input-wrapper">

                                <Mail
                                    className="input-icon"
                                    size={20}
                                />

                                <input
                                    type="email"
                                    placeholder="Enter your email address"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                        {/* PHONE */}
                        <div className="input-group">

                            <label>
                                Phone Number
                                <span className="optional">
                                    Optional
                                </span>
                            </label>

                            <div className="input-wrapper">

                                <Phone
                                    className="input-icon"
                                    size={20}
                                />

                                <input
                                    type="tel"
                                    placeholder="Enter your phone number"
                                    value={phone}
                                    onChange={(e) =>
                                        setPhone(
                                            e.target.value.replace(
                                                /\D/g,
                                                ""
                                            )
                                        )
                                    }
                                />

                            </div>

                        </div>

                        {/* PASSWORD */}
                        <div className="input-group">

                            <label>
                                Password
                            </label>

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
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(
                                            e.target.value
                                        )
                                    }
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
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

                        {/* CONFIRM PASSWORD */}
                        <div className="input-group">

                            <label>
                                Confirm Password
                            </label>

                            <div className="input-wrapper">

                                <Lock
                                    className="input-icon"
                                    size={20}
                                />

                                <input
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Confirm your password"
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(
                                            e.target.value
                                        )
                                    }
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={20} />
                                    ) : (
                                        <Eye size={20} />
                                    )}
                                </button>

                            </div>

                        </div>

                        {/* ERROR */}
                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        {/* SUCCESS */}
                        {success && (
                            <div className="register-success">
                                {success}
                            </div>
                        )}

                        {/* REGISTER BUTTON */}
                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="login-loading">
                                    Creating account...
                                </span>
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>

                    </form>

                    <div className="register-section">

                        <span>
                            Already have an account?
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/login")
                            }
                        >
                            Sign in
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

export default Register;