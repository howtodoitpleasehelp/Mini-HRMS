import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import "./login.css";

import api from "../services/api";
import { useToast } from "../context/ToastContext";

export default function Login() {

    const navigate = useNavigate();

    const { showSuccess, showError } = useToast();

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({

        email: "",
        password: ""

    });

    function handleChange(e) {

        setForm({

            ...form,

            [e.target.name]: e.target.value

        });

    }

    async function handleSubmit(e) {

        e.preventDefault();

        setLoading(true);

        try {

            const res = await api.post("/login", form);

            localStorage.setItem(

                "user",

                JSON.stringify(res.data.user)

            );

            showSuccess("Login successful.");

            navigate("/dashboard");

        } catch (err) {

            showError(

                err.response?.data?.error ||

                "Login failed."

            );

        } finally {

            setLoading(false);

        }

    }
    const user = localStorage.getItem("user");
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="login-page">

            <div className="login-card">

                <div className="login-header">

                    <div className="login-logo">
                        <i className="bi bi-people-fill"></i>
                    </div>

                    <h2>Mini HRMS</h2>

                    <p>
                        Sign in to continue to the Human Resource Management System
                    </p>

                </div>

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">

                        <label className="form-label">
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    <div className="mb-4">

                        <label className="form-label">
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary login-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span
                                    className="spinner-border spinner-border-sm me-2"
                                    role="status"
                                />
                                Signing In...
                            </>
                        ) : (
                            <>
                                <i className="bi bi-box-arrow-in-right me-2"></i>
                                Sign In
                            </>
                        )}
                    </button>

                </form>

            </div>

        </div>
    );

}