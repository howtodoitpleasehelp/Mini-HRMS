from flask import Blueprint, jsonify
from database import get_connection

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/dashboard", methods=["GET"])
def get_dashboard():

    conn = get_connection()

    try:

        # ==========================
        # Summary Cards
        # ==========================

        total_employees = conn.execute("""
            SELECT COUNT(*) AS total
            FROM employees
        """).fetchone()["total"]

        active_employees = conn.execute("""
            SELECT COUNT(*) AS total
            FROM employees
            WHERE status='Active'
        """).fetchone()["total"]

        employees_on_leave = conn.execute("""
            SELECT COUNT(*) AS total
            FROM employees
            WHERE status='On Leave'
        """).fetchone()["total"]

        payroll = conn.execute("""
            SELECT COALESCE(
                SUM(
                    basic_salary +
                    allowance -
                    deductions
                ),
                0
            ) AS total
            FROM salary
        """).fetchone()

        monthly_payroll = payroll["total"]

        # ==========================
        # Recent Employees
        # ==========================

        recent_employees = conn.execute("""
            SELECT
                employee_id,
                full_name,
                department,
                status,
                date_hired
            FROM employees
            ORDER BY date_hired DESC
            LIMIT 5
        """).fetchall()

        # ==========================
        # Department Distribution
        # ==========================

        departments = conn.execute("""
            SELECT
                department,
                COUNT(*) AS count
            FROM employees
            GROUP BY department
            ORDER BY count DESC
        """).fetchall()

        # ==========================
        # Latest Attendance
        # ==========================

        latest_attendance = conn.execute("""
            SELECT
                employees.employee_id,
                employees.full_name,
                attendance.date,
                attendance.time_in,
                attendance.status
            FROM attendance
            JOIN employees
                ON employees.id = attendance.employee_id
            ORDER BY attendance.date DESC,
                    attendance.time_in DESC
            LIMIT 5
        """).fetchall()

        return jsonify({

            "summary": {

                "totalEmployees": total_employees,
                "activeEmployees": active_employees,
                "employeesOnLeave": employees_on_leave,
                "monthlyPayroll": monthly_payroll

            },

            "workforce": {

                "recentEmployees": [
                    dict(row)
                    for row in recent_employees
                ],

                "departments": [
                    dict(row)
                    for row in departments
                ]

            },

            "attendance": {

                "latest": [
                    dict(row)
                    for row in latest_attendance
                ]

            }

        })
    finally:

        conn.close()