import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import {
    validateDate,
    validateAttendanceType,
    validateTime,
} from "./validation";

import "./attendance.css";

export default function AttendanceForm({
    attendance,
    onAttendanceAdded,
    onClear,
}) {

    const { showSuccess, showError } = useToast();

    const initialForm = {
        employee_id: "",
        date: "",
        attendance_type: "Present",
        time_in: "",
        time_out: "",
    };

    const [form, setForm] = useState(initialForm);

    const [errors, setErrors] = useState({});

    const [employees, setEmployees] = useState([]);

    const [isSubmitting, setIsSubmitting] = useState(false);

    // ==========================
    // Load Employees
    // ==========================
    const loadEmployees = async () => {

        try {

            const { data } = await api.get(
                "/attendance/employees"
            );

            setEmployees(data);

        } catch (err) {

            console.error(err);

        }

    };

    useEffect(() => {

        loadEmployees();

    }, []);

    // ==========================
    // Populate when editing
    // ==========================
    useEffect(() => {

        if (!attendance) {

            setForm(initialForm);
            setErrors({});

            return;

        }

        setForm({
            employee_id: attendance.employee_id,
            date: attendance.date,
            attendance_type: attendance.attendance_type,
            time_in: attendance.time_in || "",
            time_out: attendance.time_out || "",
        });

        setErrors({});

    }, [attendance]);

    // ==========================
    // Handle Changes
    // ==========================
    const handleChange = ({ target }) => {

        const { name, value } = target;

        setForm(prev => ({

            ...prev,

            [name]: value,

        }));

        setErrors(prev => ({

            ...prev,

            [name]: "",

        }));

    };

        // ==========================
    // Disable Time Inputs
    // ==========================
    const disableTimeFields =
        form.attendance_type === "Absent" ||
        form.attendance_type === "On Leave";

    // ==========================
    // Clear Time Fields
    // ==========================
    useEffect(() => {

        if (!disableTimeFields) return;

        setForm(prev => ({

            ...prev,

            time_in: "",
            time_out: "",

        }));

    }, [disableTimeFields]);

    // ==========================
    // Validate Form
    // ==========================
    const validateForm = () => {

        const validationErrors = {};

        if (!form.employee_id) {
            validationErrors.employee_id =
                "Please select an employee.";
        }

        const dateError = validateDate(form.date);

        if (dateError) {
            validationErrors.date = dateError;
        }

        const attendanceTypeError =
            validateAttendanceType(form.attendance_type);

        if (attendanceTypeError) {
            validationErrors.attendance_type =
                attendanceTypeError;
        }

        const timeError = validateTime(
            form.attendance_type,
            form.time_in,
            form.time_out
        );

        if (timeError) {

            if (!form.time_in) {
                validationErrors.time_in = timeError;
            } else {
                validationErrors.time_out = timeError;
            }

        }

        setErrors(validationErrors);

        return Object.keys(validationErrors).length === 0;

    };

    // ==========================
    // Today's Date
    // ==========================
    const today =
        new Date().toISOString().split("T")[0];
            // ==========================
    // Submit
    // ==========================
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);

        const payload = {

            employee_id: Number(form.employee_id),
            date: form.date,
            attendance_type: form.attendance_type,
            time_in: disableTimeFields
                ? null
                : form.time_in,
            time_out: disableTimeFields
                ? null
                : form.time_out,

        };

        try {

            if (attendance) {

                await api.put(
                    `/attendance/${attendance.id}`,
                    payload
                );

                showSuccess(
                    "Attendance updated successfully."
                );

            } else {

                await api.post(
                    "/attendance",
                    payload
                );

                showSuccess(
                    "Attendance recorded successfully."
                );

            }

            setForm(initialForm);

            setErrors({});

            onAttendanceAdded();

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
        <div className="card mb-4 shadow-sm">

            <div className="card-header">
                <h5 className="mb-0">
                    {attendance
                        ? "Edit Attendance"
                        : "Record Attendance"}
                </h5>
            </div>

            <div className="card-body">

                <form
                    onSubmit={handleSubmit}
                    noValidate
                >

                    {/* ================= Employee ================= */}

                    <div className="mb-3">

                        <label className="form-label required">
                            Employee
                        </label>

                        <select
                            className={`form-select ${
                                errors.employee_id
                                    ? "is-invalid"
                                    : ""
                            }`}
                            name="employee_id"
                            value={form.employee_id}
                            onChange={handleChange}
                        >

                            <option value="">
                                Select Employee
                            </option>

                            {employees.map(employee => (

                                <option
                                    key={employee.id}
                                    value={employee.id}
                                >
                                    {employee.employee_id} — {employee.full_name}
                                </option>

                            ))}

                        </select>

                        {errors.employee_id && (

                            <div className="invalid-feedback">
                                {errors.employee_id}
                            </div>

                        )}

                    </div>

                    {/* ================= Date ================= */}

                    <div className="row">

                        <div className="col-md-6 mb-3">

                            <label className="form-label required">
                                Date
                            </label>

                            <input
                                type="date"
                                className={`form-control ${
                                    errors.date
                                        ? "is-invalid"
                                        : ""
                                }`}
                                name="date"
                                value={form.date}
                                onChange={handleChange}
                                max={today}
                            />

                            {errors.date && (

                                <div className="invalid-feedback">
                                    {errors.date}
                                </div>

                            )}

                        </div>

                        <div className="col-md-6 mb-3">

                            <label className="form-label required">
                                Attendance Type
                            </label>

                            <select
                                className={`form-select ${
                                    errors.attendance_type
                                        ? "is-invalid"
                                        : ""
                                }`}
                                name="attendance_type"
                                value={form.attendance_type}
                                onChange={handleChange}
                            >

                                <option value="Present">
                                    Present
                                </option>

                                <option value="Absent">
                                    Absent
                                </option>

                                <option value="On Leave">
                                    On Leave
                                </option>

                            </select>

                            {errors.attendance_type && (

                                <div className="invalid-feedback">
                                    {errors.attendance_type}
                                </div>

                            )}

                        </div>

                    </div>

                    {/* ================= Time ================= */}

                    <div className="row">

                        <div className="col-md-6 mb-3">

                            <label className="form-label">
                                Time In
                            </label>

                            <input
                                type="time"
                                className={`form-control ${
                                    errors.time_in
                                        ? "is-invalid"
                                        : ""
                                }`}
                                name="time_in"
                                value={form.time_in}
                                onChange={handleChange}
                                disabled={disableTimeFields}
                            />

                            {errors.time_in && (

                                <div className="invalid-feedback">
                                    {errors.time_in}
                                </div>

                            )}

                        </div>

                        <div className="col-md-6 mb-3">

                            <label className="form-label">
                                Time Out
                            </label>

                            <input
                                type="time"
                                className={`form-control ${
                                    errors.time_out
                                        ? "is-invalid"
                                        : ""
                                }`}
                                name="time_out"
                                value={form.time_out}
                                onChange={handleChange}
                                disabled={disableTimeFields}
                            />

                            {errors.time_out && (

                                <div className="invalid-feedback">
                                    {errors.time_out}
                                </div>

                            )}

                        </div>

                    </div>

                    {/* ================= Auto Status Preview ================= */}

                    <div className="attendance-preview">

                        <small>Status Preview</small>

                        <h3>

                            {form.attendance_type === "Absent"
                                ? "Absent"
                                : form.attendance_type === "On Leave"
                                ? "On Leave"
                                : form.time_in
                                ? form.time_in <= "08:00"
                                    ? "Present"
                                    : "Late"
                                : "Waiting for Time In"}

                        </h3>

                    </div>

                    {/* ================= Buttons ================= */}

                    <div className="attendance-actions">

                        <button
                            type="submit"
                            className="btn btn-primary attendance-btn"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        role="status"
                                        aria-hidden="true"
                                    />
                                    Saving...
                                </>
                            ) : attendance ? (
                                "Update Attendance"
                            ) : (
                                "Save Attendance"
                            )}
                        </button>

                        {attendance && (

                            <button
                                type="button"
                                className="btn btn-outline-secondary attendance-btn"
                                onClick={handleCancel}
                                disabled={isSubmitting}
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