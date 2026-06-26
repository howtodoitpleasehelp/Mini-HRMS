import { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";

import "./employee.css";

import {
    sanitizeEmployeeID,
    validateEmployeeID,
    validateEmployeeName,
    validateEmail,
    sanitizePhone,
    validatePhone,
    validateDate,
    capitalizeName,
    formatE164,
} from "./validation";

import { departments } from "./department";
import { countries } from "./countries";

export default function EmployeeForm({
    employee,
    onEmployeeAdded,
    onClear,
}) {
    const { showSuccess, showError } = useToast();

    const initialForm = {
        employee_id: "",
        full_name: "",
        email: "",
        country_code: "+63",
        contact_number: "",
        department: "",
        position: "",
        date_hired: "",
        status: "Active",
    };

    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [availablePositions, setAvailablePositions] = useState([]);

    const [checkingID, setCheckingID] = useState(false);
    const [checkingEmail, setCheckingEmail] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const employeeIDTimer = useRef(null);
    const emailTimer = useRef(null);

    // ===========================
    // Populate form when editing
    // ===========================
    useEffect(() => {
        if (!employee) {
            setForm(initialForm);
            setErrors({});
            setAvailablePositions([]);
            return;
        }

        let phone = employee.contact_number || "";
        let code = "+63";

        const matchedCountry = countries.find(country =>
            phone.startsWith(country.code)
        );

        if (matchedCountry) {
            code = matchedCountry.code;
            phone = phone.slice(code.length);
        }

        setForm({
            ...employee,
            country_code: code,
            contact_number: phone,
        });

        setAvailablePositions(
            departments[employee.department] || []
        );

        setErrors({});
    }, [employee]);

    // ===========================
    // Load positions automatically
    // ===========================
    useEffect(() => {
        if (!form.department) {
            setAvailablePositions([]);
            return;
        }

        setAvailablePositions(
            departments[form.department] || []
        );
    }, [form.department]);

    // ===========================
    // Cleanup timers
    // ===========================
    useEffect(() => {
        return () => {
            clearTimeout(employeeIDTimer.current);
            clearTimeout(emailTimer.current);
        };
    }, []);

    // ===========================
    // Handle Input Change
    // ===========================
    const handleChange = ({ target: { name, value } }) => {
        let newValue = value;

        switch (name) {
            case "employee_id":
                newValue = sanitizeEmployeeID(value);
                break;

            case "contact_number":
                newValue = sanitizePhone(value);

                if (form.country_code === "+63") {
                    newValue = newValue.slice(0, 9);
                }
                break;

            case "email":
                newValue = value.trim();
                break;

            default:
                break;
        }

        if (name === "department") {
            setForm(prev => ({
                ...prev,
                department: newValue,
                position: "",
            }));

            setErrors(prev => ({
                ...prev,
                department: "",
                position: "",
            }));

            return;
        }

        if (name === "country_code") {
            let phone = form.contact_number;

            if (newValue === "+63") {
                phone = phone.slice(0, 9);
            }

            setForm(prev => ({
                ...prev,
                country_code: newValue,
                contact_number: phone,
            }));

            setErrors(prev => ({
                ...prev,
                contact_number: "",
            }));

            return;
        }

        setForm(prev => ({
            ...prev,
            [name]: newValue,
        }));

        setErrors(prev => ({
            ...prev,
            [name]: "",
        }));
    };

    // ===========================
    // Capitalize Full Name
    // ===========================
    const handleNameBlur = () => {
        setForm(prev => ({
            ...prev,
            full_name: capitalizeName(prev.full_name),
        }));
    };

    // ===========================
    // Validate Form
    // ===========================
    const validateForm = () => {
        const validationErrors = {};

        const employeeIDError = validateEmployeeID(form.employee_id);
        if (employeeIDError)
            validationErrors.employee_id = employeeIDError;

        const nameError = validateEmployeeName(form.full_name);
        if (nameError)
            validationErrors.full_name = nameError;

        const emailError = validateEmail(form.email);
        if (emailError)
            validationErrors.email = emailError;

        const phoneError = validatePhone(
            form.country_code,
            form.contact_number
        );

        if (phoneError)
            validationErrors.contact_number = phoneError;

        if (!form.department.trim())
            validationErrors.department =
                "Please select a department.";

        if (!form.position.trim()) {
            validationErrors.position =
                "Please select a position.";
        } else if (
            !(departments[form.department] || []).includes(form.position)
        ) {
            validationErrors.position =
                "Invalid position selected.";
        }

        if (!form.date_hired) {
            validationErrors.date_hired =
                "Date hired is required.";
        } else {
            const dateError = validateDate(form.date_hired);

            if (dateError) {
                validationErrors.date_hired = dateError;
            } else {
                const hiredDate = new Date(`${form.date_hired}T00:00:00`);
                const today = new Date();

                today.setHours(0, 0, 0, 0);

                if (hiredDate > today) {
                    validationErrors.date_hired =
                        "Date hired cannot be in the future.";
                }
            }
        }

        const allowedStatus = [
            "Active",
            "On Leave",
            "Resigned",
        ];

        if (!allowedStatus.includes(form.status)) {
            validationErrors.status =
                "Invalid employment status.";
        }

        // Preserve async validation errors
        if (errors.employee_id)
            validationErrors.employee_id = errors.employee_id;

        if (errors.email)
            validationErrors.email = errors.email;

        setErrors(validationErrors);

        return Object.keys(validationErrors).length === 0;
    };

        // ===========================
    // Employee ID Uniqueness Check
    // ===========================
    const checkEmployeeID = async (employeeID) => {
        if (employee) return;
        if (!employeeID) return;
        if (validateEmployeeID(employeeID)) return;

        try {
            setCheckingID(true);

            const { data } = await api.get(
                `/employees/check-id/${employeeID}`
            );

            // Ignore stale response
            if (employeeID !== form.employee_id) return;

            setErrors(prev => ({
                ...prev,
                employee_id: data.exists
                    ? "Employee ID already exists."
                    : "",
            }));
        } catch (err) {
            console.error(err);
        } finally {
            setCheckingID(false);
        }
    };

    // ===========================
    // Email Uniqueness Check
    // ===========================
    const checkEmail = async (email) => {
        if (employee) return;
        if (!email) return;
        if (validateEmail(email)) return;

        try {
            setCheckingEmail(true);

            const { data } = await api.get(
                `/employees/check-email/${encodeURIComponent(email)}`
            );

            // Ignore stale response
            if (email !== form.email) return;

            setErrors(prev => ({
                ...prev,
                email: data.exists
                    ? "Email already exists."
                    : "",
            }));
        } catch (err) {
            console.error(err);
        } finally {
            setCheckingEmail(false);
        }
    };

    // ===========================
    // Debounce Employee ID Check
    // ===========================
    useEffect(() => {
        if (employee) return;

        clearTimeout(employeeIDTimer.current);

        if (!form.employee_id) {
            setCheckingID(false);
            return;
        }

        employeeIDTimer.current = setTimeout(() => {
            checkEmployeeID(form.employee_id);
        }, 500);

        return () =>
            clearTimeout(employeeIDTimer.current);
    }, [form.employee_id]);

    // ===========================
    // Debounce Email Check
    // ===========================
    useEffect(() => {
        if (employee) return;

        clearTimeout(emailTimer.current);

        if (!form.email) {
            setCheckingEmail(false);
            return;
        }

        emailTimer.current = setTimeout(() => {
            checkEmail(form.email);
        }, 500);

        return () =>
            clearTimeout(emailTimer.current);
    }, [form.email]);

    // ===========================
    // Submit
    // ===========================
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (checkingID || checkingEmail) {
            showError(
                "Please wait until validation is complete."
            );
            return;
        }

        if (!validateForm()) return;

        if (errors.employee_id || errors.email) {
            showError(
                "Please fix the validation errors first."
            );
            return;
        }

        setIsSubmitting(true);

        const payload = {
            ...form,
            contact_number: formatE164(
                form.country_code,
                form.contact_number
            ),
        };

        try {
            if (employee) {
                await api.put(
                    `/employees/${employee.id}`,
                    payload
                );

                showSuccess(
                    "Employee updated successfully."
                );
            } else {
                await api.post(
                    "/employees",
                    payload
                );

                showSuccess(
                    "Employee added successfully."
                );
            }

            setForm(initialForm);
            setErrors({});
            setAvailablePositions([]);

            clearTimeout(employeeIDTimer.current);
            clearTimeout(emailTimer.current);

            onEmployeeAdded();

            if (onClear) {
                onClear();
            }

        } catch (err) {
            console.error(err);

            showError(
                err.response?.data?.error ||
                "Something went wrong."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="card employee-form mb-4">
            <div className="card-header">
            <h5 className="mb-0">
            {employee ? "Edit Employee" : "Add Employee"}
            </h5>
            </div>

            <div className="card-body">
                <form onSubmit={handleSubmit} noValidate>

                {/* Employee ID & Name */}
                    <div className="row">

                        <div className="col-md-4 mb-3">
                        <label className="form-label required">
                        Employee ID
                        </label>

                        <input
                        type="text"
                        className={`form-control ${errors.employee_id ? "is-invalid" : ""}`}
                        name="employee_id"
                        value={form.employee_id}
                        onChange={handleChange}
                        maxLength={11}
                        placeholder="e.g. 10000000001"
                        required
                        disabled={isSubmitting}
                        />

                        {checkingID && (
                        <small className="text-primary">
                        Checking employee ID...
                        </small>
                        )}

                        {errors.employee_id && (
                        <div className="invalid-feedback">
                        {errors.employee_id}
                        </div>
                        )}

                        </div>

                        <div className="col-md-8 mb-3">

                        <label className="form-label required">
                        Full Name
                        </label>

                        <input
                        type="text"
                        className={`form-control ${errors.full_name ? "is-invalid" : ""}`}
                        name="full_name"
                        value={form.full_name}
                        onChange={handleChange}
                        onBlur={handleNameBlur}
                        placeholder="Juan Dela Cruz"
                        required
                        disabled={isSubmitting}
                        />

                        {errors.full_name && (
                        <div className="invalid-feedback">
                        {errors.full_name}
                        </div>
                        )}

                        </div>

                    </div>

                    {/* Email & Contact */}
                    <div className="row">

                        <div className="col-md-6 mb-3">

                        <label className="form-label required">
                        Email
                        </label>

                        <input
                        type="email"
                        className={`form-control ${errors.email ? "is-invalid" : ""}`}
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="employee@email.com"
                        required
                        disabled={isSubmitting}
                        />

                        {checkingEmail && (
                        <small className="text-primary">
                        Checking email...
                        </small>
                        )}

                        {errors.email && (
                        <div className="invalid-feedback">
                        {errors.email}
                        </div>
                        )}

                        </div>

                        <div className="col-md-6 mb-3">

                        <label className="form-label required">
                        Contact Number
                        </label>

                        <div className="input-group">

                        <select
                        className="form-select"
                        style={{ maxWidth: "170px" }}
                        name="country_code"
                        value={form.country_code}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        >

                        {countries.map(country => (
                        <option
                        key={country.code}
                        value={country.code}
                        >
                        {country.name} ({country.code})
                        </option>
                        ))}

                        </select>

                        <input
                        type="text"
                        className={`form-control ${errors.contact_number ? "is-invalid" : ""}`}
                        name="contact_number"
                        value={form.contact_number}
                        onChange={handleChange}
                        maxLength={form.country_code === "+63" ? 9 : 15}
                        placeholder={
                        form.country_code === "+63"
                        ? "917123456"
                        : "Enter number"
                        }
                        disabled={isSubmitting}
                        />

                        </div>

                        {errors.contact_number && (
                        <div className="text-danger small mt-1">
                        {errors.contact_number}
                        </div>
                        )}

                        </div>

                    </div>

                    {/* Department & Position */}
                    <div className="row">

                        <div className="col-md-6 mb-3">

                        <label className="form-label required">
                        Department
                        </label>

                        <select
                        className={`form-select ${errors.department ? "is-invalid" : ""}`}
                        name="department"
                        value={form.department}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        >

                        <option value="">
                        Select Department
                        </option>

                        {Object.keys(departments).map(department => (
                        <option
                        key={department}
                        value={department}
                        >
                        {department}
                        </option>
                        ))}

                        </select>

                        {errors.department && (
                        <div className="invalid-feedback">
                        {errors.department}
                        </div>
                        )}

                        </div>

                        <div className="col-md-6 mb-3">

                        <label className="form-label required">
                        Position
                        </label>

                        <select
                        className={`form-select ${errors.position ? "is-invalid" : ""}`}
                        name="position"
                        value={form.position}
                        onChange={handleChange}
                        disabled={!form.department || isSubmitting}
                        >

                        <option value="">
                        Select Position
                        </option>

                        {availablePositions.map(position => (
                        <option
                        key={position}
                        value={position}
                        >
                        {position}
                        </option>
                        ))}

                        </select>

                        {errors.position && (
                        <div className="invalid-feedback">
                        {errors.position}
                        </div>
                        )}

                        </div>

                    </div>

                    {/* Date Hired & Status */}
                    <div className="row">

                        <div className="col-md-6 mb-3">

                        <label className="form-label required">
                        Date Hired
                        </label>

                        <input
                            type="date"
                            className={`form-control ${errors.date_hired ? "is-invalid" : ""}`}
                            name="date_hired"
                            value={form.date_hired}
                            onChange={handleChange}
                            max={new Date().toISOString().split("T")[0]}
                            required
                            disabled={isSubmitting}
                        />

                        {errors.date_hired && (
                        <div className="invalid-feedback">
                        {errors.date_hired}
                        </div>
                        )}

                        </div>

                        <div className="col-md-6 mb-3">

                        <label className="form-label required">
                        Employment Status
                        </label>

                        <select
                        className={`form-select ${errors.status ? "is-invalid" : ""}`}
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        >

                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Resigned">Resigned</option>

                        </select>

                        {errors.status && (
                        <div className="invalid-feedback">
                        {errors.status}
                        </div>
                        )}

                        </div>

                    </div>

                    {/* Buttons */}

                    <div className="form-actions">

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={
                        isSubmitting ||
                        checkingID ||
                        checkingEmail
                    }
                    >

                    {isSubmitting
                        ? "Saving..."
                        : employee
                        ? "Update Employee"
                        : "Save Employee"}

                    </button>

                    {employee && (

                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={isSubmitting}
                        onClick={() => {
                        setForm(initialForm);
                        setErrors({});
                        setAvailablePositions([]);
                        clearTimeout(employeeIDTimer.current);
                        clearTimeout(emailTimer.current);

                        if (onClear) onClear();
                        }}
                    >
                    Cancel
                    </button>

                    )}

                    </div>

                </form>
            </div>
        </div>
    );
}
