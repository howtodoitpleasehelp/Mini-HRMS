export default function RecentEmployees({ employees }) {

    return (

        <div className="card shadow-sm">

            <div className="card-header">

                <strong>Recent Employees</strong>

            </div>

            <div className="card-body p-0">

                <table className="table table-hover mb-0">

                    <thead>

                        <tr>

                            <th>ID</th>

                            <th>Name</th>

                            <th>Status</th>

                        </tr>

                    </thead>

                    <tbody>

                        {employees.map((employee) => (

                            <tr key={employee.employee_id}>

                                <td>{employee.employee_id}</td>

                                <td>{employee.full_name}</td>

                                <td>{employee.status}</td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </div>

    );

}