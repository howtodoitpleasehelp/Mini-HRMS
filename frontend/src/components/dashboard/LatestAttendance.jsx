export default function LatestAttendance({
    attendance
}) {

    return (

        <div className="card shadow-sm mt-4">

            <div className="card-header">

                <strong>

                    Latest Attendance

                </strong>

            </div>

            <div className="card-body p-0">

                <table className="table table-striped mb-0">

                    <thead>

                        <tr>

                            <th>Name</th>

                            <th>Time In</th>

                            <th>Status</th>

                        </tr>

                    </thead>

                    <tbody>

                        {attendance.map((record, index) => (

                            <tr key={index}>

                                <td>

                                    {record.full_name}

                                </td>

                                <td>

                                    {record.time_in || "-"}

                                </td>

                                <td>

                                    {record.status}

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </div>

    );

}