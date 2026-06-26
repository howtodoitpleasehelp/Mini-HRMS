from flask import Blueprint, request, jsonify
from database import get_connection
from werkzeug.security import check_password_hash

login_bp = Blueprint("login", __name__)


# =====================================
# Login
# =====================================

@login_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Request body is required."
        }), 400

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    conn = get_connection()

    try:

        # -------------------------
        # Find user by email
        # -------------------------
        user = conn.execute(
            """
            SELECT *
            FROM users
            WHERE LOWER(email) = LOWER(?)
            """,
            (email,)
        ).fetchone()

        # -------------------------
        # Verify credentials
        # -------------------------
        if not user or not check_password_hash(
            user["password"],
            password
        ):
            return jsonify({
                "error": "Invalid email or password."
            }), 401

        # -------------------------
        # Login successful
        # -------------------------
        return jsonify({

            "message": "Login successful.",

            "user": {

                "id": user["id"],
                "name": user["full_name"],
                "username": user["username"],
                "email": user["email"],
                "role": user["role"]

            }

        })

    finally:

        conn.close()