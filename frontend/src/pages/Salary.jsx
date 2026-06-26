import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import SalaryForm from "../components/salary/SalaryForm";
import SalaryTable from "../components/salary/SalaryTable";
import api from "../services/api";

export default function Salary() {
    const [salaries, setSalaries] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [selectedSalary, setSelectedSalary] = useState(null);

    // ===========================
    // Load salary records
    // ===========================
    const loadSalaries = async () => {
        try {
            const response = await api.get("/salary");
            setSalaries(response.data);
        } catch (error) {
            console.error("Failed to load salaries:", error);
        }
    };

    // ===========================
    // Load employees
    // ===========================
    const loadEmployees = async () => {
        try {
            const response = await api.get("/employees");
            setEmployees(response.data);
        } catch (error) {
            console.error("Failed to load employees:", error);
        }
    };

    useEffect(() => {
        loadEmployees();
        loadSalaries();
    }, []);

    return (
        <Layout>

            <div className="salary-page">

                <div className="salary-container">

                    <div className="salary-header">

                        <div>

                            <h2 className="salary-title">
                                Salary Management
                            </h2>

                            <p className="salary-subtitle">
                                Manage employee salary records and compensation details.
                            </p>

                        </div>

                    </div>

                    <SalaryForm
                        employees={employees}
                        salary={selectedSalary}
                        onSalaryAdded={loadSalaries}
                        onClear={() => setSelectedSalary(null)}
                    />

                    <SalaryTable
                        salaries={salaries}
                        onEdit={setSelectedSalary}
                        onDelete={loadSalaries}
                    />

                </div>

            </div>

        </Layout>
    );
}