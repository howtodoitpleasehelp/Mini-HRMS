import { useEffect, useState } from "react";

import Layout from "../components/Layout";

import AttendanceForm from "../components/attendance/AttendanceForm";
import AttendanceTable from "../components/attendance/AttendanceTable";

import api from "../services/api";

import "../components/attendance/attendance.css";

export default function Attendance() {

    const [attendance, setAttendance] = useState([]);
    const [selectedAttendance, setSelectedAttendance] = useState(null);

    const loadAttendance = async () => {
        try {
            const response = await api.get("/attendance");
            setAttendance(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        loadAttendance();
    }, []);

    return (
        <Layout>

            <div className="attendance-page">

                <div className="attendance-container">

                    <div className="attendance-header">

                        <h2 className="attendance-title">
                            Attendance Management
                        </h2>

                        <p className="attendance-subtitle">
                            Record and monitor employee attendance.
                        </p>

                    </div>

                    <AttendanceForm
                        attendance={selectedAttendance}
                        onAttendanceAdded={loadAttendance}
                        onClear={() => setSelectedAttendance(null)}
                    />

                    <AttendanceTable
                        attendance={attendance}
                        onEdit={setSelectedAttendance}
                        onDelete={loadAttendance}
                    />

                </div>

            </div>

        </Layout>
    );
}