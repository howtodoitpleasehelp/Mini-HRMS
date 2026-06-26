from flask import Blueprint, request, jsonify
from database import get_connection
import sqlite3

salary_bp = Blueprint("salary", __name__)


# ==========================
# Validation
# ==========================
def validate_salary(data):
    try:
        basic = float(data["basic_salary"])
        allowance = float(data.get("allowance", 0))
        deductions = float(data.get("deductions", 0))
    except (ValueError, TypeError):
        return "Salary fields must be valid numbers."

    if basic < 0:
        return "Basic salary cannot be negative."

    if allowance < 0:
        return "Allowance cannot be negative."

    if deductions < 0:
        return "Deductions cannot be negative."

    return None


# ==========================
# Compute Net Salary
# ==========================
def compute_net_salary(basic, allowance, deductions):
    return basic + allowance - deductions

# ==========================
# Get All Salary Records
# ==========================
@salary_bp.route("/salary", methods=["GET"])
def get_salary():

    conn = get_connection()

    salaries = conn.execute("""
        SELECT
            salary.id,
            salary.employee_id,
            employees.employee_id AS employee_code,
            employees.full_name,
            salary.basic_salary,
            salary.allowance,
            salary.deductions
        FROM salary
        JOIN employees
            ON employees.id = salary.employee_id
        ORDER BY employees.employee_id ASC
    """).fetchall()

    conn.close()

    results = []

    for row in salaries:
        row = dict(row)

        row["net_salary"] = compute_net_salary(
            row["basic_salary"],
            row["allowance"],
            row["deductions"]
        )

        results.append(row)

    return jsonify(results)

# ==========================
# Add Salary
# ==========================
@salary_bp.route("/salary", methods=["POST"])
def add_salary():

    data = request.json

    error = validate_salary(data)

    if error:
        return jsonify({"error": error}), 400

    conn = get_connection()

    # Verify employee exists
    employee = conn.execute(
        """
        SELECT id
        FROM employees
        WHERE id = ?
        """,
        (data["employee_id"],)
    ).fetchone()

    if not employee:
        conn.close()
        return jsonify({
            "error": "Employee not found."
        }), 404

    # One salary record per employee
    existing = conn.execute(
        """
        SELECT id
        FROM salary
        WHERE employee_id = ?
        """,
        (data["employee_id"],)
    ).fetchone()

    if existing:
        conn.close()
        return jsonify({
            "error": "Salary record already exists for this employee."
        }), 409

    try:
        conn.execute(
            """
            INSERT INTO salary
            (
                employee_id,
                basic_salary,
                allowance,
                deductions
            )
            VALUES (?, ?, ?, ?)
            """,
            (
                data["employee_id"],
                float(data["basic_salary"]),
                float(data.get("allowance", 0)),
                float(data.get("deductions", 0))
            )
        )

        conn.commit()

    except sqlite3.Error as e:
        conn.rollback()
        conn.close()

        return jsonify({
            "error": str(e)
        }), 500

    conn.close()

    return jsonify({
        "message": "Salary added successfully."
    }), 201


# ==========================
# Update Salary
# ==========================
@salary_bp.route("/salary/<int:id>", methods=["PUT"])
def update_salary(id):

    data = request.json

    error = validate_salary(data)

    if error:
        return jsonify({"error": error}), 400

    conn = get_connection()

    salary = conn.execute(
        """
        SELECT id
        FROM salary
        WHERE id = ?
        """,
        (id,)
    ).fetchone()

    if not salary:
        conn.close()
        return jsonify({
            "error": "Salary record not found."
        }), 404

    employee = conn.execute(
        """
        SELECT id
        FROM employees
        WHERE id = ?
        """,
        (data["employee_id"],)
    ).fetchone()

    if not employee:
        conn.close()
        return jsonify({
            "error": "Employee not found."
        }), 404

    existing = conn.execute(
        """
        SELECT id
        FROM salary
        WHERE employee_id = ?
        AND id != ?
        """,
        (
            data["employee_id"],
            id
        )
    ).fetchone()

    if existing:
        conn.close()
        return jsonify({
            "error": "This employee already has another salary record."
        }), 409

    try:
        conn.execute(
            """
            UPDATE salary
            SET
                employee_id = ?,
                basic_salary = ?,
                allowance = ?,
                deductions = ?
            WHERE id = ?
            """,
            (
                data["employee_id"],
                float(data["basic_salary"]),
                float(data.get("allowance", 0)),
                float(data.get("deductions", 0)),
                id
            )
        )

        conn.commit()

    except sqlite3.Error as e:
        conn.rollback()
        conn.close()

        return jsonify({
            "error": str(e)
        }), 500

    conn.close()

    return jsonify({
        "message": "Salary updated successfully."
    })

# ==========================
# Delete Salary
# ==========================
@salary_bp.route("/salary/<int:id>", methods=["DELETE"])
def delete_salary(id):

    conn = get_connection()

    salary = conn.execute(
        """
        SELECT id
        FROM salary
        WHERE id = ?
        """,
        (id,)
    ).fetchone()

    if not salary:
        conn.close()

        return jsonify({
            "error": "Salary record not found."
        }), 404

    conn.execute(
        """
        DELETE FROM salary
        WHERE id = ?
        """,
        (id,)
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Salary deleted successfully."
    })