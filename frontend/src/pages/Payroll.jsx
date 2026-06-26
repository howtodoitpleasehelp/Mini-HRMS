import { useEffect, useState } from "react";

import Layout from "../components/Layout";
import PayrollTable from "../components/payroll/PayrollTable";

import api from "../services/api";

import { useToast } from "../context/ToastContext";

export default function Payroll() {

    const { showSuccess, showError } = useToast();

    const [payroll, setPayroll] = useState([]);
    const [loading, setLoading] = useState(true);

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    const [year, setYear] = useState(currentYear);
    const [month, setMonth] = useState(currentMonth);
    const [schedule, setSchedule] = useState(1);

    const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];

    const loadPayroll = async () => {

        setLoading(true);

        try {

            const { data } = await api.get(
                "/payroll",
                {
                    params: {
                        year,
                        month,
                        schedule,
                    },
                }
            );

            setPayroll(data);

        } catch (err) {

            console.error(err);

            showError("Failed to load payroll.");

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        loadPayroll();

    }, [year, month, schedule]);

        const generatePayroll = async () => {

        setLoading(true);

        try {

            const { data } = await api.post(
                "/payroll/generate",
                {
                    year,
                    month,
                    schedule,
                }
            );

            showSuccess(
                `${data.message}\nPayroll Date: ${data.payroll_date}`
            );

            await loadPayroll();

        } catch (err) {

            console.error(err);

            showError(
                err.response?.data?.error ||
                "Failed to generate payroll."
            );

        } finally {

            setLoading(false);

        }

    };

    const printPayroll = () => {

        window.print();

    };

        return (

            <Layout>
                <div className="payroll-page">

                    {/* Header */}
                    <div className="payroll-header">
                        <h2 className="payroll-title">
                            Payroll Management
                        </h2>

                        <p className="payroll-subtitle">
                            Generate, review, and print employee payroll summaries.
                        </p>
                    </div>

                    {/* Filters */}
                    <div className="card payroll-filter-card shadow-sm">

                        <div className="card-header">
                            <h5 className="mb-0">
                                Payroll Filters
                            </h5>
                        </div>

                        <div className="card-body">

                            <div className="row g-4 align-items-end">

                                {/* Year */}
                                <div className="col-lg-3 col-md-6">
                                    <label className="form-label">
                                        Year
                                    </label>

                                    <select
                                        className="form-select"
                                        value={year}
                                        onChange={(e) =>
                                            setYear(Number(e.target.value))
                                        }
                                    >
                                        {Array.from(
                                            { length: 11 },
                                            (_, i) => currentYear - 5 + i
                                        ).map((y) => (
                                            <option key={y} value={y}>
                                                {y}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Month */}
                                <div className="col-lg-3 col-md-6">
                                    <label className="form-label">
                                        Month
                                    </label>

                                    <select
                                        className="form-select"
                                        value={month}
                                        onChange={(e) =>
                                            setMonth(Number(e.target.value))
                                        }
                                    >
                                        {months.map((name, index) => (
                                            <option
                                                key={index}
                                                value={index + 1}
                                            >
                                                {name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Schedule */}
                                <div className="col-lg-3 col-md-6">
                                    <label className="form-label">
                                        Payroll Schedule
                                    </label>

                                    <select
                                        className="form-select"
                                        value={schedule}
                                        onChange={(e) =>
                                            setSchedule(Number(e.target.value))
                                        }
                                    >
                                        <option value={1}>
                                            First Payroll
                                        </option>

                                        <option value={2}>
                                            Second Payroll
                                        </option>
                                    </select>
                                </div>

                                {/* Buttons */}
                                <div className="col-lg-3 col-md-6">

                                    <div className="d-grid gap-2">

                                        <button
                                            className="btn btn-success payroll-btn"
                                            onClick={generatePayroll}
                                            disabled={loading}
                                        >
                                            <i className="bi bi-calculator me-2"></i>

                                            {loading
                                                ? "Generating..."
                                                : "Generate Payroll"}
                                        </button>

                                        <button
                                            className="btn btn-outline-primary payroll-btn"
                                            onClick={printPayroll}
                                        >
                                            <i className="bi bi-printer me-2"></i>

                                            Print Summary
                                        </button>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Table */}

                    {loading ? (

                        <div className="card shadow-sm">

                            <div className="card-body text-center py-5">

                                <div
                                    className="spinner-border text-primary mb-3"
                                    role="status"
                                />

                                <h6 className="mb-1">
                                    Loading Payroll
                                </h6>

                                <small className="text-muted">
                                    Please wait while payroll records are being loaded.
                                </small>

                            </div>

                        </div>

                    ) : (

                        <PayrollTable
                            payroll={payroll}
                            onDelete={loadPayroll}
                        />

                    )}

                </div>
            </Layout>

    );

}