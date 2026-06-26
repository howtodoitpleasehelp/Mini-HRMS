import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import EmployeeForm from "../components/employees/EmployeeForm";
import EmployeeTable from "../components/employees/EmployeeTable";

import api from "../services/api";

export default function Employees() {

    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const loadEmployees = async () => {
        try {
            const response = await api.get("/employees");

            console.log("GET /employees:", response.data);

            setEmployees(response.data);
        } catch (error) {
            console.error("GET /employees failed:", error);
        }
    };

    useEffect(() => {
        console.log("Employees page mounted");
        loadEmployees();
    }, []);

    useEffect(() => {
        console.log("State employees:", employees);
    }, [employees]);

    return (
        <Layout>

            <div className="employee-page">

                <div className="employee-container">

                    <div className="employee-header">

                        <div>
                            <h2 className="employee-title">
                                Employee Management
                            </h2>

                            <p className="employee-subtitle">
                                Add, update, and manage employee records.
                            </p>
                        </div>

                    </div>

                    <EmployeeForm
                        employee={selectedEmployee}
                        onEmployeeAdded={loadEmployees}
                        onClear={() => setSelectedEmployee(null)}
                    />

                    <EmployeeTable
                        employees={employees}
                        onEdit={setSelectedEmployee}
                        onDelete={loadEmployees}
                    />

                </div>

            </div>

        </Layout>
    );
}

