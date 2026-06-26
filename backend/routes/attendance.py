from flask import Blueprint, request, jsonify
from database import get_connection
import sqlite3
from datetime import datetime

attendance_bp = Blueprint("attendance", __name__)

WORK_START = "08:00"


def compute_status(attendance_type, time_in):
    """
    Automatically compute attendance status.
    """

    if attendance_type == "Absent":
        return "Absent"

    if attendance_type == "On Leave":
        return "On Leave"

    if not time_in:
        return "Absent"

    if time_in <= WORK_START:
        return "Present"

    return "Late"

@attendance_bp.route("/attendance", methods=["GET"])
def get_attendance():

    conn = get_connection()

    records = conn.execute("""
        SELECT
            attendance.id,
            attendance.employee_id,
            employees.employee_id AS employee_code,
            employees.full_name,
            attendance.date,
            attendance.attendance_type,
            attendance.time_in,
            attendance.time_out,
            attendance.status
        FROM attendance

        JOIN employees
            ON employees.id = attendance.employee_id

        ORDER BY attendance.date DESC,
                 employees.employee_id ASC
    """).fetchall()

    conn.close()

    return jsonify([dict(row) for row in records])

@attendance_bp.route("/attendance/employees", methods=["GET"])
def attendance_employees():

    conn = get_connection()

    employees = conn.execute("""
        SELECT
            id,
            employee_id,
            full_name
        FROM employees
        ORDER BY employee_id ASC
    """).fetchall()

    conn.close()

    return jsonify([dict(row) for row in employees])

def validate_attendance(data):

    if not data.get("employee_id"):
        return "Please select an employee."

    if not data.get("date"):
        return "Date is required."

    if not data.get("attendance_type"):
        return "Attendance type is required."

    allowed_types = [
        "Present",
        "Absent",
        "On Leave"
    ]

    if data["attendance_type"] not in allowed_types:
        return "Invalid attendance type."

    # Future dates are not allowed
    attendance_date = datetime.strptime(
        data["date"],
        "%Y-%m-%d"
    ).date()

    if attendance_date > datetime.today().date():
        return "Attendance date cannot be in the future."

    # Present requires Time In
    if data["attendance_type"] == "Present":

        if not data.get("time_in"):
            return "Time In is required."

        if not data.get("time_out"):
            return "Time Out is required."

        if data["time_out"] <= data["time_in"]:
            return "Time Out must be later than Time In."

    return None

@attendance_bp.route("/attendance", methods=["POST"])
def add_attendance():

    data = request.json

    error = validate_attendance(data)

    if error:
        return jsonify({"error": error}), 400

    conn = get_connection()

    # Prevent duplicate attendance
    existing = conn.execute("""
        SELECT id
        FROM attendance
        WHERE employee_id = ?
        AND date = ?
    """,
    (
        data["employee_id"],
        data["date"]
    )).fetchone()

    if existing:
        conn.close()

        return jsonify({
            "error": "Attendance for this employee already exists on this date."
        }), 409

    status = compute_status(
        data["attendance_type"],
        data.get("time_in")
    )

    # Remove times for Absent / On Leave
    time_in = (
        data.get("time_in")
        if data["attendance_type"] == "Present"
        else None
    )

    time_out = (
        data.get("time_out")
        if data["attendance_type"] == "Present"
        else None
    )

    try:

        conn.execute("""
            INSERT INTO attendance
            (
                employee_id,
                date,
                attendance_type,
                time_in,
                time_out,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            data["employee_id"],
            data["date"],
            data["attendance_type"],
            time_in,
            time_out,
            status
        ))

        conn.commit()

    except sqlite3.IntegrityError:

        conn.close()

        return jsonify({
            "error": "Unable to save attendance."
        }), 400

    conn.close()

    return jsonify({
        "message": "Attendance recorded successfully."
    }), 201

@attendance_bp.route("/attendance/<int:id>", methods=["PUT"])
def update_attendance(id):

    data = request.json

    error = validate_attendance(data)

    if error:
        return jsonify({"error": error}), 400

    conn = get_connection()

    # Check if record exists
    record = conn.execute("""
        SELECT id
        FROM attendance
        WHERE id = ?
    """, (id,)).fetchone()

    if not record:
        conn.close()

        return jsonify({
            "error": "Attendance record not found."
        }), 404

    # Prevent duplicate attendance for the same employee/date
    duplicate = conn.execute("""
        SELECT id
        FROM attendance
        WHERE employee_id = ?
        AND date = ?
        AND id != ?
    """,
    (
        data["employee_id"],
        data["date"],
        id
    )).fetchone()

    if duplicate:
        conn.close()

        return jsonify({
            "error": "Attendance for this employee already exists on this date."
        }), 409

    status = compute_status(
        data["attendance_type"],
        data.get("time_in")
    )

    time_in = (
        data.get("time_in")
        if data["attendance_type"] == "Present"
        else None
    )

    time_out = (
        data.get("time_out")
        if data["attendance_type"] == "Present"
        else None
    )

    conn.execute("""
        UPDATE attendance
        SET
            employee_id = ?,
            date = ?,
            attendance_type = ?,
            time_in = ?,
            time_out = ?,
            status = ?
        WHERE id = ?
    """,
    (
        data["employee_id"],
        data["date"],
        data["attendance_type"],
        time_in,
        time_out,
        status,
        id
    ))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Attendance updated successfully."
    })

@attendance_bp.route("/attendance/<int:id>", methods=["DELETE"])
def delete_attendance(id):

    conn = get_connection()

    record = conn.execute("""
        SELECT id
        FROM attendance
        WHERE id = ?
    """, (id,)).fetchone()

    if not record:
        conn.close()

        return jsonify({
            "error": "Attendance record not found."
        }), 404

    conn.execute("""
        DELETE FROM attendance
        WHERE id = ?
    """, (id,))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Attendance deleted successfully."
    })

