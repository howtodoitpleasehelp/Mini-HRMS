DROP TABLE IF EXISTS employees;

CREATE TABLE employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    employee_id TEXT NOT NULL UNIQUE,

    full_name TEXT NOT NULL,

    email TEXT NOT NULL UNIQUE,

    contact_number TEXT NOT NULL UNIQUE,

    position TEXT NOT NULL,

    department TEXT NOT NULL,

    date_hired TEXT NOT NULL,

    status TEXT NOT NULL CHECK(
        status IN ('Active','On Leave','Resigned')
    )
);


INSERT INTO users (
    full_name,
    email,
    password,
    role
)
VALUES (
    'Administrator',
    'admin@test.com',
    'admin123',
    'Admin'
);