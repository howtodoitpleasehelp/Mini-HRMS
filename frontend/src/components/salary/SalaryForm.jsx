import { useState, useEffect } from "react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";

import "./salary.css";

import {
    validateBasicSalary,
    validateAllowance,
    validateDeductions,
    computeNetSalary,
    formatCurrency,
} from "./validation";

export default function SalaryForm({
    employees,
    salary,
    onSalaryAdded,
    onClear,
}) {
    const { showSuccess, showError } = useToast();

    const initialForm = {
        employee_id: "",
        basic_salary: "",
        allowance: 0,
        deductions: 0,
    };

    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // ===========================
    // Populate form when editing
    // ===========================
    useEffect(() => {
        if (!salary) {
            setForm(initialForm);
            setErrors({});
            return;
        }

        setForm({
            employee_id: salary.employee_id,
            basic_salary: salary.basic_salary,
            allowance: salary.allowance,
            deductions: salary.deductions,
        });

        setErrors({});
    }, [salary]);

    // ===========================
    // Handle Change
    // ===========================
    const handleChange = ({ target: { name, value } }) => {
        setForm(prev => ({
            ...prev,
            [name]: value,
        }));

        setErrors(prev => ({
            ...prev,
            [name]: "",
        }));
    };

    // ===========================
    // Validation
    // ===========================
    const validateForm = () => {
        const validationErrors = {};

        if (!form.employee_id)
            validationErrors.employee_id =
                "Please select an employee.";

        const basicError =
            validateBasicSalary(form.basic_salary);

        if (basicError)
            validationErrors.basic_salary = basicError;

        const allowanceError =
            validateAllowance(form.allowance);

        if (allowanceError)
            validationErrors.allowance = allowanceError;

        const deductionError =
            validateDeductions(form.deductions);

        if (deductionError)
            validationErrors.deductions = deductionError;

        setErrors(validationErrors);

        return Object.keys(validationErrors).length === 0;
    };

    // ===========================
    // Submit
    // ===========================
    const handleSubmit = async e => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);

        const payload = {
            employee_id: Number(form.employee_id),
            basic_salary: Number(form.basic_salary),
            allowance: Number(form.allowance),
            deductions: Number(form.deductions),
        };

        try {
            if (salary) {
                await api.put(
                    `/salary/${salary.id}`,
                    payload
                );

                showSuccess(
                    "Salary updated successfully."
                );
            } else {
                await api.post(
                    "/salary",
                    payload
                );

                showSuccess(
                    "Salary added successfully."
                );
            }

            setForm(initialForm);
            setErrors({});

            onSalaryAdded();

            if (onClear)
                onClear();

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

    // ===========================
    // Live Net Salary
    // ===========================
    const netSalary = computeNetSalary(
        form.basic_salary,
        form.allowance,
        form.deductions
    );

    return (
        <div className="card salary-form">

            <div className="card-header">
                <h5 className="mb-0">
                    {salary
                        ? "Edit Salary"
                        : "Assign Salary"}
                </h5>
            </div>

            <div className="card-body">

                <form
                    onSubmit={handleSubmit}
                    noValidate
                >

                    {/* Employee */}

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
                            disabled={salary}
                        >

                            <option value="">
                                Select Employee
                            </option>

                            {employees.map(emp => (
                                <option
                                    key={emp.id}
                                    value={emp.id}
                                >
                                    {emp.employee_id} - {emp.full_name}
                                </option>
                            ))}

                        </select>

                        {errors.employee_id && (
                            <div className="invalid-feedback">
                                {errors.employee_id}
                            </div>
                        )}

                    </div>

                    {/* Salary */}

                    <div className="row">

                        <div className="col-md-4 mb-3">

                            <label className="form-label required">
                                Basic Salary
                            </label>

                            <input
                                type="number"
                                className={`form-control ${
                                    errors.basic_salary
                                        ? "is-invalid"
                                        : ""
                                }`}
                                name="basic_salary"
                                value={form.basic_salary}
                                onChange={handleChange}
                            />

                            {errors.basic_salary && (
                                <div className="invalid-feedback">
                                    {errors.basic_salary}
                                </div>
                            )}

                        </div>

                        <div className="col-md-4 mb-3">

                            <label className="form-label">
                                Allowance
                            </label>

                            <input
                                type="number"
                                className={`form-control ${
                                    errors.allowance
                                        ? "is-invalid"
                                        : ""
                                }`}
                                name="allowance"
                                value={form.allowance}
                                onChange={handleChange}
                            />

                            {errors.allowance && (
                                <div className="invalid-feedback">
                                    {errors.allowance}
                                </div>
                            )}

                        </div>

                        <div className="col-md-4 mb-3">

                            <label className="form-label">
                                Deductions
                            </label>

                            <input
                                type="number"
                                className={`form-control ${
                                    errors.deductions
                                        ? "is-invalid"
                                        : ""
                                }`}
                                name="deductions"
                                value={form.deductions}
                                onChange={handleChange}
                            />

                            {errors.deductions && (
                                <div className="invalid-feedback">
                                    {errors.deductions}
                                </div>
                            )}

                        </div>

                    </div>

                    {/* Net Salary */}

                    <div className="salary-summary">

                        <small>Estimated Net Salary</small>

                        <h3>
                            {formatCurrency(netSalary)}
                        </h3>

                    </div>

                    {/* Buttons */}

                    <div className="d-flex gap-2">

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? "Saving..."
                                : salary
                                ? "Update Salary"
                                : "Save Salary"}
                        </button>

                        {salary && (

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => {
                                    setForm(initialForm);
                                    setErrors({});

                                    if (onClear)
                                        onClear();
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