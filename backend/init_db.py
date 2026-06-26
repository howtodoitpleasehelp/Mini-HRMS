from database import get_connection
from werkzeug.security import generate_password_hash

conn = get_connection()
cursor = conn.cursor()

# ==========================
# Users
# ==========================
cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
)
""")

# ==========================
# Admin User
# ==========================
cursor.execute("""
INSERT OR IGNORE INTO users
(
    id,
    full_name,
    username,
    email,
    password,
    role
)
VALUES
(
    1,
    'System Administrator',
    'admin',
    'admin@minihrms.local',
    ?,
    'Administrator'
)
""",
(
    generate_password_hash("HRMS@2026"),
))

# ==========================
# Employees
# ==========================
cursor.execute("""
CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    contact_number TEXT NOT NULL UNIQUE,
    position TEXT NOT NULL,
    department TEXT NOT NULL,
    date_hired TEXT NOT NULL,
    status TEXT NOT NULL
)
""")

# ==========================
# Salary
# ==========================
cursor.execute("""
CREATE TABLE IF NOT EXISTS salary (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL UNIQUE,
    basic_salary REAL NOT NULL,
    allowance REAL NOT NULL DEFAULT 0,
    deductions REAL NOT NULL DEFAULT 0,
    FOREIGN KEY (employee_id)
        REFERENCES employees(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
)
""")

# ==========================
# Attendance
# ==========================
cursor.execute("""
CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    attendance_type TEXT NOT NULL,
    time_in TEXT,
    time_out TEXT,
    status TEXT NOT NULL,

    FOREIGN KEY (employee_id)
        REFERENCES employees(id)
        ON DELETE CASCADE,

    UNIQUE(employee_id, date)
)
""")

# ==========================
# Payroll
# ==========================
cursor.execute("""
CREATE TABLE IF NOT EXISTS payroll (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    employee_id INTEGER NOT NULL,

    payroll_year INTEGER NOT NULL,
    payroll_month INTEGER NOT NULL,
    payroll_schedule INTEGER NOT NULL,

    payroll_date TEXT NOT NULL,

    basic_salary REAL NOT NULL,
    allowance REAL NOT NULL DEFAULT 0,
    deductions REAL NOT NULL DEFAULT 0,
    net_salary REAL NOT NULL,

    FOREIGN KEY (employee_id)
        REFERENCES employees(id),

    UNIQUE (
        employee_id,
        payroll_year,
        payroll_month,
        payroll_schedule
    )
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS payroll_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),

    first_payroll_day INTEGER NOT NULL,
    second_payroll_day INTEGER NOT NULL
);
""")

cursor.execute("""
INSERT OR IGNORE INTO payroll_settings (
    id,
    first_payroll_day,
    second_payroll_day
)
VALUES (
    1,
    15,
    30
)
""")

conn.commit()
conn.close()

print("Database initialized successfully.")