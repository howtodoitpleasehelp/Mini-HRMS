import api from "../../services/api";
import { FaEdit, FaTrashAlt } from "react-icons/fa";

export default function AttendanceTable({
    attendance,
    onEdit,
    onDelete,
}) {

    const deleteAttendance = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this attendance record?"
        );

        if (!confirmed) return;

        try {

            await api.delete(`/attendance/${id}`);

            alert("Attendance deleted successfully.");

            onDelete();

        } catch (error) {

            console.error(error);

            alert("Failed to delete attendance.");

        }

    };

    const getStatusBadge = (status) => {

        switch (status) {

            case "Present":
                return "bg-success";

            case "Late":
                return "bg-warning text-dark";

            case "Absent":
                return "bg-danger";

            case "On Leave":
                return "bg-primary";

            default:
                return "bg-secondary";

        }

    };

    return (

        <div className="card attendance-table">

            <div className="card-header">

                <h5 className="mb-0">
                    Attendance Records
                </h5>

            </div>

            <div className="card-body table-responsive">

                <table className="table table-hover align-middle">

                    <thead className="table-dark">

                        <tr>

                            <th>Employee ID</th>

                            <th>Employee Name</th>

                            <th>Date</th>

                            <th>Attendance Type</th>

                            <th>Time In</th>

                            <th>Time Out</th>

                            <th>Status</th>

                            <th width="170">
                                Actions
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {attendance.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="8"
                                    className="text-center py-4"
                                >

                                    No attendance records found.

                                </td>

                            </tr>

                        ) : (

                            attendance.map(record => (

                                <tr key={record.id}>

                                    <td>
                                        {record.employee_code}
                                    </td>

                                    <td>
                                        {record.full_name}
                                    </td>

                                    <td>
                                        {record.date}
                                    </td>

                                    <td>
                                        {record.attendance_type}
                                    </td>

                                    <td>
                                        {record.time_in || "-"}
                                    </td>

                                    <td>
                                        {record.time_out || "-"}
                                    </td>

                                    <td>

                                        <span
                                            className={`badge ${getStatusBadge(record.status)}`}
                                        >

                                            {record.status}

                                        </span>

                                    </td>

                                    <td>

                                        <div className="action-buttons">

                                            <button
                                                type="button"
                                                className="icon-btn edit-btn"
                                                title="Edit Attendance"
                                                onClick={() => onEdit(record)}
                                            >
                                                <FaEdit />
                                            </button>

                                            <button
                                                type="button"
                                                className="icon-btn delete-btn"
                                                title="Delete Attendance"
                                                onClick={() =>
                                                    deleteAttendance(record.id)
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