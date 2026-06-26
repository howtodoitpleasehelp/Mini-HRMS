from flask import Blueprint, jsonify, request
from database import get_connection
from datetime import date
import calendar

payroll_bp = Blueprint("payroll", __name__)


# ==========================================
# Get Payroll Summary
# ==========================================
@payroll_bp.route("/payroll", methods=["GET"])
def get_payroll():

    year = request.args.get("year")
    month = request.args.get("month")
    schedule = request.args.get("schedule")

    conn = get_connection()

    query = """
        SELECT

            payroll.id,

            payroll.payroll_year,
            payroll.payroll_month,
            payroll.payroll_schedule,

            payroll.payroll_date,

            payroll.basic_salary,
            payroll.allowance,
            payroll.deductions,
            payroll.net_salary,

            employees.employee_id,
            employees.full_name

        FROM payroll

        INNER JOIN employees
            ON payroll.employee_id = employees.id

        WHERE 1 = 1
    """

    params = []

    if year:
        query += " AND payroll.payroll_year = ?"
        params.append(year)

    if month:
        query += " AND payroll.payroll_month = ?"
        params.append(month)

    if schedule:
        query += " AND payroll.payroll_schedule = ?"
        params.append(schedule)

    query += """
        ORDER BY

            payroll.payroll_year DESC,
            payroll.payroll_month DESC,
            payroll.payroll_schedule DESC,
            employees.employee_id ASC
    """

    payroll = conn.execute(
        query,
        params
    ).fetchall()

    conn.close()

    return jsonify([
        dict(row)
        for row in payroll
    ])

    conn = get_connection()

    payroll = conn.execute(
        """
        SELECT

            payroll.id,

            payroll.payroll_year,
            payroll.payroll_month,
            payroll.payroll_schedule,

            payroll.payroll_date,

            payroll.basic_salary,
            payroll.allowance,
            payroll.deductions,
            payroll.net_salary,

            employees.employee_id,
            employees.full_name

        FROM payroll

        INNER JOIN employees
            ON payroll.employee_id = employees.id

        ORDER BY

            payroll.payroll_year DESC,
            payroll.payroll_month DESC,
            payroll.payroll_schedule DESC,
            employees.employee_id ASC
        """
    ).fetchall()

    conn.close()

    return jsonify([
        dict(row)
        for row in payroll
    ])

# ==========================================
# Get Payroll Settings
# ==========================================
@payroll_bp.route("/payroll/settings", methods=["GET"])
def get_payroll_settings():

    conn = get_connection()

    settings = conn.execute(
        """
        SELECT
            first_payroll_day,
            second_payroll_day
        FROM payroll_settings
        WHERE id = 1
        """
    ).fetchone()

    conn.close()

    if not settings:

        return jsonify({
            "error": "Payroll settings not found."
        }), 404

    return jsonify(dict(settings))


# ==========================================
# Update Payroll Settings
# ==========================================
@payroll_bp.route("/payroll/settings", methods=["PUT"])
def update_payroll_settings():

    data = request.get_json()

    first_day = int(data["first_payroll_day"])
    second_day = int(data["second_payroll_day"])

    # ----------------------------
    # Validation
    # ----------------------------
    if first_day < 1 or first_day > 31:

        return jsonify({
            "error": "First payroll day must be between 1 and 31."
        }), 400

    if second_day < 1 or second_day > 31:

        return jsonify({
            "error": "Second payroll day must be between 1 and 31."
        }), 400

    if first_day >= second_day:

        return jsonify({
            "error": "Second payroll day must be greater than the first payroll day."
        }), 400

    conn = get_connection()

    conn.execute(
        """
        UPDATE payroll_settings
        SET

            first_payroll_day = ?,
            second_payroll_day = ?

        WHERE id = 1
        """,
        (
            first_day,
            second_day
        )
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Payroll settings updated successfully."
    })

# ==========================================
# Generate Payroll
# ==========================================
@payroll_bp.route("/payroll/generate", methods=["POST"])
def generate_payroll():

    data = request.get_json()

    year = int(data["year"])
    month = int(data["month"])
    schedule = int(data["schedule"])

    if schedule not in [1, 2]:
        return jsonify({
            "error": "Invalid payroll schedule."
        }), 400

    conn = get_connection()

    try:

        # ----------------------------------
        # Read Payroll Settings
        # ----------------------------------
        settings = conn.execute(
            """
            SELECT
                first_payroll_day,
                second_payroll_day
            FROM payroll_settings
            WHERE id = 1
            """
        ).fetchone()

        if not settings:

            return jsonify({
                "error": "Payroll settings not found."
            }), 404

        if schedule == 1:
            payroll_day = settings["first_payroll_day"]
        else:
            payroll_day = settings["second_payroll_day"]

        # ----------------------------------
        # Handle February / Short Months
        # ----------------------------------
        last_day = calendar.monthrange(
            year,
            month
        )[1]

        payroll_day = min(
            payroll_day,
            last_day
        )

        payroll_date = date(
            year,
            month,
            payroll_day
        ).isoformat()

        # ----------------------------------
        # Load Salary Records
        # ----------------------------------
        salaries = conn.execute(
            """
            SELECT

                employee_id,

                basic_salary,

                allowance,

                deductions

            FROM salary
            """
        ).fetchall()

        generated = 0

        # ----------------------------------
        # Generate Payroll
        # ----------------------------------
        for salary in salaries:

            employee_id = salary["employee_id"]

            existing = conn.execute(
                """
                SELECT id

                FROM payroll

                WHERE employee_id = ?
                AND payroll_year = ?
                AND payroll_month = ?
                AND payroll_schedule = ?
                """,
                (
                    employee_id,
                    year,
                    month,
                    schedule
                )
            ).fetchone()

            if existing:
                continue

            basic_salary = salary["basic_salary"]
            allowance = salary["allowance"]
            deductions = salary["deductions"]

            net_salary = (
                basic_salary
                + allowance
                - deductions
            )

            conn.execute(
                """
                INSERT INTO payroll
                (

                    employee_id,

                    payroll_year,
                    payroll_month,
                    payroll_schedule,

                    payroll_date,

                    basic_salary,
                    allowance,
                    deductions,
                    net_salary

                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    employee_id,

                    year,
                    month,
                    schedule,

                    payroll_date,

                    basic_salary,
                    allowance,
                    deductions,
                    net_salary
                )
            )

            generated += 1

        conn.commit()

        return jsonify({
            "message": f"{generated} payroll record(s) generated successfully.",
            "payroll_date": payroll_date
        })

    finally:

        conn.close()

# ==========================================
# Delete Payroll Record
# ==========================================
@payroll_bp.route("/payroll/<int:id>", methods=["DELETE"])
def delete_payroll(id):

    conn = get_connection()

    try:

        payroll = conn.execute(
            """
            SELECT id
            FROM payroll
            WHERE id = ?
            """,
            (id,)
        ).fetchone()

        if not payroll:

            return jsonify({
                "error": "Payroll record not found."
            }), 404

        conn.execute(
            """
            DELETE FROM payroll
            WHERE id = ?
            """,
            (id,)
        )

        conn.commit()

        return jsonify({
            "message": "Payroll record deleted successfully."
        })

    finally:

        conn.close()