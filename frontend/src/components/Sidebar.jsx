import {
  FaUsers,
  FaMoneyBill,
  FaCalendarCheck,
  FaFileInvoiceDollar,
  FaHome,
  FaUserTie,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";
import "./sidebar.css";


export default function Sidebar({
    sidebarOpen,
    setSidebarOpen
}) {
  return (
    <div className={`sidebar ${sidebarOpen ? "show" : ""}`}>
        <div className="sidebar-header">
            <div className="sidebar-logo">
                <FaUserTie />
            </div>

            <div>
                <h3 className="sidebar-title">Mini HRMS</h3>
            </div>
        </div>

      <div className="sidebar-divider"></div>

      <nav className="sidebar-nav">

        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaHome className="sidebar-icon" />
          Dashboard
        </NavLink>

        <NavLink
          to="/employees"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaUsers className="sidebar-icon" />
          Employees
        </NavLink>

        <NavLink
          to="/salary"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaMoneyBill className="sidebar-icon" />
          Salary
        </NavLink>

        <NavLink
          to="/attendance"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaCalendarCheck className="sidebar-icon" />
          Attendance
        </NavLink>

        <NavLink
          to="/payroll"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaFileInvoiceDollar className="sidebar-icon" />
          Payroll
        </NavLink>

      </nav>

      <div
          className={`sidebar-overlay ${sidebarOpen ? "show" : ""}`}
          onClick={() => setSidebarOpen(false)}
      ></div>
    </div>
  );
}