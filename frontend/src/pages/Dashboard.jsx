import { useEffect, useState } from "react";

import Layout from "../components/Layout";

import SummaryCards from "../components/dashboard/SummaryCards";
import RecentEmployees from "../components/dashboard/RecentEmployees";
import DepartmentOverview from "../components/dashboard/DepartmentOverview";
import LatestAttendance from "../components/dashboard/LatestAttendance";

import api from "../services/api";

export default function Dashboard() {

    const [dashboard, setDashboard] = useState({

        summary: {
            totalEmployees: 0,
            activeEmployees: 0,
            employeesOnLeave: 0,
            monthlyPayroll: 0
        },

        workforce: {
            recentEmployees: [],
            departments: []
        },

        attendance: {
            latest: []
        }

    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadDashboard();

    }, []);

    async function loadDashboard() {

        try {

            const res = await api.get("/dashboard");

            setDashboard(res.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    }

    if (loading) {

        return (

            <Layout>

                <h2 className="mb-4">
                    Dashboard
                </h2>

                <p>Loading dashboard...</p>

            </Layout>

        );

    }

    return (
        <Layout>

            <div className="dashboard-page">

                <div className="dashboard-header">

                    <div>
                        <h2 className="dashboard-title">
                            Dashboard
                        </h2>

                        <p className="dashboard-subtitle">
                            Overview of your workforce and HR activities.
                        </p>
                    </div>

                </div>

                {/* Summary Cards */}

                <SummaryCards
                    summary={dashboard.summary}
                />

                {/* Recent Employees + Department */}

                <div className="row dashboard-row">

                    <div className="col-lg-7 mb-4">

                        <RecentEmployees
                            employees={dashboard.workforce.recentEmployees}
                        />

                    </div>

                    <div className="col-lg-5 mb-4">

                        <DepartmentOverview
                            departments={dashboard.workforce.departments}
                        />

                    </div>

                </div>

                {/* Latest Attendance */}

                <LatestAttendance
                    attendance={dashboard.attendance.latest}
                />

            </div>

        </Layout>
    );

}