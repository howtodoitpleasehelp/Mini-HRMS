import SummaryCard from "./SummaryCard";

export default function SummaryCards({ summary }) {

    return (

        <div className="row g-4 summary-cards-row">

            <div className="col-md-6 col-xl-3">
                <SummaryCard
                    title="Total Employees"
                    value={summary.totalEmployees}
                    color="primary"
                />
            </div>

            <div className="col-md-6 col-xl-3">
                <SummaryCard
                    title="Active Employees"
                    value={summary.activeEmployees}
                    color="success"
                />
            </div>

            <div className="col-md-6 col-xl-3">
                <SummaryCard
                    title="Employees on Leave"
                    value={summary.employeesOnLeave}
                    color="warning"
                />
            </div>

            <div className="col-md-6 col-xl-3">
                <SummaryCard
                    title="Monthly Payroll"
                    value={`₱${Number(summary.monthlyPayroll).toLocaleString()}`}
                    color="info"
                />
            </div>

        </div>

    );

}