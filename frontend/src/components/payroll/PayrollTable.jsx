import api from "../../services/api";
import { FaTrashAlt } from "react-icons/fa";

import "./payroll.css";

export default function PayrollTable({
    payroll,
    onDelete,
}) {

    const deletePayroll = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this payroll record?"
        );

        if (!confirmed) return;

        try {

            await api.delete(`/payroll/${id}`);

            alert("Payroll record deleted successfully.");

            onDelete();

        } catch (err) {

            console.error(err);

            alert("Failed to delete payroll record.");

        }

    };

    const formatCurrency = (amount) => {

        return Number(amount).toLocaleString(
            "en-PH",
            {
                style: "currency",
                currency: "PHP",
            }
        );

    };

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

    const getSchedule = (schedule) => {

        return schedule === 1
            ? "First Payroll"
            : "Second Payroll";

    };

    return (

        <div className="card payroll-table payroll-print">

            <div className="card-header">

                <h5 className="mb-0">

                    Payroll Summary

                </h5>

            </div>

            <div className="card-body table-responsive">

                <table className="table table-hover align-middle">

                    <thead className="table-dark">

                        <tr>

                            <th>Employee ID</th>

                            <th>Employee Name</th>

                            <th>Year</th>

                            <th>Month</th>

                            <th>Schedule</th>

                            <th className="text-end">
                                Basic Salary
                            </th>

                            <th className="text-end">
                                Allowance
                            </th>

                            <th className="text-end">
                                Deductions
                            </th>

                            <th className="text-end">
                                Net Salary
                            </th>

                            <th>
                                Payroll Date
                            </th>

                            <th width="120">
                                Actions
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {payroll.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="11"
                                    className="text-center py-4"
                                >

                                    No payroll records found.

                                </td>

                            </tr>

                        ) : (

                            payroll.map((record) => (

                                <tr key={record.id}>

                                    <td>
                                        {record.employee_id}
                                    </td>

                                    <td className="fw-semibold">
                                        {record.full_name}
                                    </td>

                                    <td>
                                        {record.payroll_year}
                                    </td>

                                    <td>
                                        {months[record.payroll_month - 1]}
                                    </td>

                                    <td>

                                        <span className="badge bg-info text-dark">

                                            {getSchedule(record.payroll_schedule)}

                                        </span>

                                    </td>

                                    <td className="text-end">
                                        {formatCurrency(record.basic_salary)}
                                    </td>

                                    <td className="text-end">
                                        {formatCurrency(record.allowance)}
                                    </td>

                                    <td className="text-end">
                                        {formatCurrency(record.deductions)}
                                    </td>

                                    <td className="text-end fw-bold text-success">
                                        {formatCurrency(record.net_salary)}
                                    </td>

                                    <td>
                                        {record.payroll_date}
                                    </td>

                                    <td>

                                        <div className="action-buttons">

                                            <button
                                                type="button"
                                                className="icon-btn delete-btn"
                                                title="Delete Payroll"
                                                onClick={() =>
                                                    deletePayroll(record.id)
                                                }
                                            >
                                                <FaTrashAlt />
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

        </div>

    );

}