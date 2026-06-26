import api from "../../services/api";
import {
    FaEdit,
    FaTrashAlt,
} from "react-icons/fa";

export default function EmployeeTable({
    employees = [],
    onEdit,
    onDelete,
}) {

    console.log("EmployeeTable received:", employees);

    const deleteEmployee = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this employee?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/employees/${id}`);

            alert("Employee deleted successfully!");

            if (onDelete) {
                onDelete();
            }

        } catch (error) {
            console.error("Delete Error:", error);
            alert("Failed to delete employee.");
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "Active":
                return "bg-success";

            case "On Leave":
                return "bg-warning text-dark";

            case "Resigned":
                return "bg-danger";

            default:
                return "bg-secondary";
        }
    };

    return (
        <div className="card employee-table-card">

            <div className="card-header">
                <h5 className="mb-0">
                    Employee List ({employees.length})
                </h5>
            </div>

            <div className="card-body table-responsive">

                <table className="table employee-table align-middle">

                    <thead className="table-dark">
                        <tr>
                            <th>Employee ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Contact</th>
                            <th>Position</th>
                            <th>Department</th>
                            <th>Date Hired</th>
                            <th>Status</th>
                            <th width="170">Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {employees.length === 0 ? (

                            <tr>
                                <td
                                    colSpan="9"
                                    className="text-center py-4"
                                >
                                    No employees found.
                                </td>
                            </tr>

                        ) : (

                            employees.map((employee) => {

                                console.log("Rendering employee:", employee);

                                return (
                                    <tr
                                        key={
                                            employee.id ??
                                            employee.employee_id
                                        }
                                    >
                                        <td>{employee.employee_id}</td>
                                        <td>{employee.full_name}</td>
                                        <td>{employee.email}</td>
                                        <td>{employee.contact_number}</td>
                                        <td>{employee.position}</td>
                                        <td>{employee.department}</td>
                                        <td>{employee.date_hired}</td>

                                        <td>
                                            <span
                                                className={`badge ${getStatusBadge(
                                                    employee.status
                                                )}`}
                                            >
                                                {employee.status}
                                            </span>
                                        </td>
                                        <td>

                                            <div className="action-buttons">

                                                <button
                                                    className="icon-btn edit-btn"
                                                    onClick={() => onEdit(employee)}
                                                    title="Edit Employee"
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    className="icon-btn delete-btn"
                                                    onClick={() => deleteEmployee(employee.id)}
                                                    title="Delete Employee"
                                                >
                                                    <FaTrashAlt />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>
                                );
                            })

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}