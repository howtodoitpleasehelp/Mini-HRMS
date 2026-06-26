import api from "../../services/api";
import { formatCurrency } from "./validation";
import {
    FaEdit,
    FaTrashAlt,
} from "react-icons/fa";


export default function SalaryTable({
    salaries,
    onEdit,
    onDelete,
}) {

    const deleteSalary = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this salary record?"
        );

        if (!confirmed) return;

        try {

            await api.delete(`/salary/${id}`);

            alert("Salary deleted successfully.");

            onDelete();

        } catch (error) {

            console.error(error);

            alert("Failed to delete salary.");

        }
    };

    return (
        <div className="card salary-table">

            <div className="card-header">
                <h5 className="mb-0">
                    Salary List
                </h5>
            </div>

            <div className="card-body table-responsive">

                <table className="table table-hover align-middle">

                    <thead className="table-dark">

                        <tr>
                            <th>Employee ID</th>
                            <th>Employee Name</th>
                            <th>Basic Salary</th>
                            <th>Allowance</th>
                            <th>Deductions</th>
                            <th>Net Salary</th>
                            <th width="170">
                                Actions
                            </th>
                        </tr>

                    </thead>

                    <tbody>

                        {salaries.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="7"
                                    className="text-center py-4"
                                >
                                    No salary records found.
                                </td>

                            </tr>

                        ) : (

                            salaries.map((salary) => {

                                const netSalary =
                                    Number(salary.basic_salary) +
                                    Number(salary.allowance) -
                                    Number(salary.deductions);

                                return (

                                    <tr key={salary.id}>

                                        <td>
                                            {salary.employee_code}
                                        </td>

                                        <td>
                                            {salary.full_name}
                                        </td>

                                        <td className="salary-amount">
                                            {formatCurrency(salary.basic_salary)}
                                        </td>

                                        <td className="salary-amount">
                                            {formatCurrency(salary.allowance)}
                                        </td>
                                        <td className="salary-amount">
                                            {formatCurrency(salary.deductions)}
                                        </td>

                                        <td className="net-salary">
                                            {formatCurrency(netSalary)}
                                        </td>

                                        <td>
                                            <div className="action-buttons">

                                                <button
                                                    className="icon-btn edit-btn"
                                                    onClick={() => onEdit(salary)}
                                                    title="Edit Salary"
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    className="icon-btn delete-btn"
                                                    onClick={() => deleteSalary(salary.id)}
                                                    title="Delete Salary"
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