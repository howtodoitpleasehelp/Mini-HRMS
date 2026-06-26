from flask import Blueprint, request, jsonify
from database import get_connection
import sqlite3
import re

employees_bp = Blueprint("employees", __name__)

EMAIL_REGEX = re.compile(
    r"^(?!\.)(?!.*\.\.)[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$"
)

NAME_REGEX = re.compile(
    r"^[A-Za-z.'-]+(?: [A-Za-z.'-]+)+$"
)


# ===========================
# Validation
# ===========================

def validate_employee(data):
    employee_id = data.get("employee_id", "").strip()
    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    contact_number = data.get("contact_number", "").strip()

    if not employee_id:
        return "Employee ID is required."

    if not employee_id.isdigit():
        return "Employee ID must contain numbers only."

    if len(employee_id) > 11:
        return "Employee ID must not exceed 11 digits."

    if not NAME_REGEX.match(full_name):
        return "Invalid employee name."

    if not EMAIL_REGEX.match(email):
        return "Invalid email."

    if not contact_number.startswith("+"):
        return "Phone number must be in E.164 format."

    return None


# ===========================
# Get Employees
# ===========================

@employees_bp.route("/employees", methods=["GET"])
def get_employees():
    conn = get_connection()

    try:
        employees = conn.execute("""
            SELECT *
            FROM employees
            ORDER BY CAST(employee_id AS INTEGER) ASC
        """).fetchall()

        return jsonify([dict(row) for row in employees])

    finally:
        conn.close()


# ===========================
# Check Employee ID
# ===========================

@employees_bp.route("/employees/check-id/<employee_id>")
def check_employee_id(employee_id):
    conn = get_connection()

    try:
        employee = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE employee_id = ?
            """,
            (employee_id,)
        ).fetchone()

        return jsonify({
            "exists": employee is not None
        })

    finally:
        conn.close()


# ===========================
# Check Email
# ===========================

@employees_bp.route("/employees/check-email/<path:email>")
def check_email(email):
    conn = get_connection()

    try:
        employee = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE LOWER(email)=LOWER(?)
            """,
            (email,)
        ).fetchone()

        return jsonify({
            "exists": employee is not None
        })

    finally:
        conn.close()

# ===========================
# Add Employee
# ===========================

@employees_bp.route("/employees", methods=["POST"])
def add_employee():
    data = request.get_json()

    error = validate_employee(data)
    if error:
        return jsonify({"error": error}), 400

    employee_id = data["employee_id"].strip()
    full_name = data["full_name"].strip()
    email = data["email"].strip().lower()
    contact_number = data["contact_number"].strip()
    position = data["position"].strip()
    department = data["department"].strip()
    date_hired = data["date_hired"]
    status = data["status"]

    conn = get_connection()

    try:
        # -----------------------
        # Duplicate Employee ID
        # -----------------------
        existing = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE employee_id = ?
            """,
            (employee_id,)
        ).fetchone()

        if existing:
            return jsonify({
                "error": "Employee ID already exists."
            }), 409

        # -----------------------
        # Duplicate Email
        # -----------------------
        existing = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE LOWER(email)=LOWER(?)
            """,
            (email,)
        ).fetchone()

        if existing:
            return jsonify({
                "error": "Email already exists."
            }), 409

        # -----------------------
        # Duplicate Contact Number
        # -----------------------
        existing = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE contact_number = ?
            """,
            (contact_number,)
        ).fetchone()

        if existing:
            return jsonify({
                "error": "Phone number already exists."
            }), 409

        # -----------------------
        # Insert Employee
        # -----------------------
        conn.execute(
            """
            INSERT INTO employees
            (
                employee_id,
                full_name,
                email,
                contact_number,
                position,
                department,
                date_hired,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                employee_id,
                full_name,
                email,
                contact_number,
                position,
                department,
                date_hired,
                status
            )
        )

        conn.commit()

        return jsonify({
            "message": "Employee added successfully."
        }), 201

    except sqlite3.IntegrityError as e:
        conn.rollback()

        message = str(e)

        if "employee_id" in message:
            return jsonify({
                "error": "Employee ID already exists."
            }), 409

        if "email" in message:
            return jsonify({
                "error": "Email already exists."
            }), 409

        if "contact_number" in message:
            return jsonify({
                "error": "Phone number already exists."
            }), 409

        return jsonify({
            "error": "Database constraint failed."
        }), 409

    except Exception as e:
        conn.rollback()
        print(e)

        return jsonify({
            "error": "An unexpected server error occurred."
        }), 500

    finally:
        conn.close()

# ===========================
# Update Employee
# ===========================

@employees_bp.route("/employees/<int:id>", methods=["PUT"])
def update_employee(id):
    data = request.get_json()

    error = validate_employee(data)
    if error:
        return jsonify({"error": error}), 400

    employee_id = data["employee_id"].strip()
    full_name = data["full_name"].strip()
    email = data["email"].strip().lower()
    contact_number = data["contact_number"].strip()
    position = data["position"].strip()
    department = data["department"].strip()
    date_hired = data["date_hired"]
    status = data["status"]

    conn = get_connection()

    try:
        # -----------------------
        # Check employee exists
        # -----------------------
        existing = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE id = ?
            """,
            (id,)
        ).fetchone()

        if not existing:
            return jsonify({
                "error": "Employee not found."
            }), 404

        # -----------------------
        # Duplicate Employee ID
        # -----------------------
        existing = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE employee_id = ?
            AND id != ?
            """,
            (employee_id, id)
        ).fetchone()

        if existing:
            return jsonify({
                "error": "Employee ID already exists."
            }), 409

        # -----------------------
        # Duplicate Email
        # -----------------------
        existing = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE LOWER(email)=LOWER(?)
            AND id != ?
            """,
            (email, id)
        ).fetchone()

        if existing:
            return jsonify({
                "error": "Email already exists."
            }), 409

        # -----------------------
        # Duplicate Contact Number
        # -----------------------
        existing = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE contact_number = ?
            AND id != ?
            """,
            (contact_number, id)
        ).fetchone()

        if existing:
            return jsonify({
                "error": "Phone number already exists."
            }), 409

        # -----------------------
        # Update Employee
        # -----------------------
        conn.execute(
            """
            UPDATE employees
            SET
                employee_id = ?,
                full_name = ?,
                email = ?,
                contact_number = ?,
                position = ?,
                department = ?,
                date_hired = ?,
                status = ?
            WHERE id = ?
            """,
            (
                employee_id,
                full_name,
                email,
                contact_number,
                position,
                department,
                date_hired,
                status,
                id
            )
        )

        conn.commit()

        return jsonify({
            "message": "Employee updated successfully."
        })

    except sqlite3.IntegrityError:
        conn.rollback()

        return jsonify({
            "error": "Database constraint failed."
        }), 409

    except Exception as e:
        conn.rollback()
        print(e)

        return jsonify({
            "error": "An unexpected server error occurred."
        }), 500

    finally:
        conn.close()


# ===========================
# Delete Employee
# ===========================

@employees_bp.route("/employees/<int:id>", methods=["DELETE"])
def delete_employee(id):
    conn = get_connection()

    try:
        employee = conn.execute(
            """
            SELECT id
            FROM employees
            WHERE id = ?
            """,
            (id,)
        ).fetchone()

        if not employee:
            return jsonify({
                "error": "Employee not found."
            }), 404

        conn.execute(
            """
            DELETE FROM employees
            WHERE id = ?
            """,
            (id,)
        )

        conn.commit()

        return jsonify({
            "message": "Employee deleted successfully."
        })

    except Exception as e:
        conn.rollback()
        print(e)

        return jsonify({
            "error": "Failed to delete employee."
        }), 500

    finally:
        conn.close()