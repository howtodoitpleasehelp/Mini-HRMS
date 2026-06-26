export default function DepartmentOverview({
    departments
}) {

    const max =
        departments.length > 0
            ? Math.max(
                  ...departments.map(d => d.count)
              )
            : 1;

    return (

        <div className="card shadow-sm">

            <div className="card-header">

                <strong>
                    Department Distribution
                </strong>

            </div>

            <div className="card-body">

                {departments.map((department) => (

                    <div
                        key={department.department}
                        className="mb-3"
                    >

                        <div className="d-flex justify-content-between">

                            <span>

                                {department.department}

                            </span>

                            <strong>

                                {department.count}

                            </strong>

                        </div>

                        <div className="progress">

                            <div
                                className="progress-bar"
                                style={{
                                    width: `${department.count / max * 100}%`
                                }}
                            />

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );

}