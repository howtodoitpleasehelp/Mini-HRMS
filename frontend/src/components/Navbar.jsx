import { useNavigate } from "react-router-dom";
import {
    FaBars,
    FaUserCircle,
    FaSignOutAlt,
} from "react-icons/fa";

import "./navbar.css";

export default function Navbar({
    sidebarOpen,
    setSidebarOpen,
}) {

    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));

    function handleLogout() {
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    }

    return (
        <nav className="top-navbar">

            <div className="navbar-left">

                <button
                    className="menu-btn"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                    <FaBars />
                </button>

                <div>
                    <h4 className="navbar-title">
                        Human Resource Management System
                    </h4>

                    <small className="navbar-subtitle">
                        Employee Management Dashboard
                    </small>
                </div>

            </div>

            <div className="navbar-right">

                <div className="navbar-user">

                    <FaUserCircle className="user-avatar" />

                    <div>
                        <div className="user-name">
                            {user?.name}
                        </div>

                        <small className="user-role">
                            Administrator
                        </small>
                    </div>

                </div>

                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    <FaSignOutAlt />
                    Logout
                </button>

            </div>

        </nav>
    );
}