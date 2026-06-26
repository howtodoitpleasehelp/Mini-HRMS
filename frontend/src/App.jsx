import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Salary from "./pages/Salary";
import Attendance from "./pages/Attendance";
import Payroll from "./pages/Payroll";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {

    return (

        <Routes>

            {/* Landing Page */}

            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            {/* Login */}

            <Route
                path="/login"
                element={<Login />}
            />

            {/* Dashboard */}

            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            {/* Employees */}

            <Route
                path="/employees"
                element={
                    <ProtectedRoute>
                        <Employees />
                    </ProtectedRoute>
                }
            />

            {/* Salary */}

            <Route
                path="/salary"
                element={
                    <ProtectedRoute>
                        <Salary />
                    </ProtectedRoute>
                }
            />

            {/* Attendance */}

            <Route
                path="/attendance"
                element={
                    <ProtectedRoute>
                        <Attendance />
                    </ProtectedRoute>
                }
            />

            {/* Payroll */}

            <Route
                path="/payroll"
                element={
                    <ProtectedRoute>
                        <Payroll />
                    </ProtectedRoute>
                }
            />

            {/* Unknown Routes */}

            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />

        </Routes>

    );

}

export default App;