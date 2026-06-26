// ===========================
// Basic Salary
// ===========================
export function validateBasicSalary(value) {
    if (value === "" || value === null)
        return "Basic salary is required.";

    const salary = Number(value);

    if (Number.isNaN(salary))
        return "Basic salary must be a valid number.";

    if (salary < 0)
        return "Basic salary cannot be negative.";

    return "";
}

// ===========================
// Allowance
// ===========================
export function validateAllowance(value) {
    if (value === "" || value === null)
        return "";

    const allowance = Number(value);

    if (Number.isNaN(allowance))
        return "Allowance must be a valid number.";

    if (allowance < 0)
        return "Allowance cannot be negative.";

    return "";
}

// ===========================
// Deductions
// ===========================
export function validateDeductions(value) {
    if (value === "" || value === null)
        return "";

    const deductions = Number(value);

    if (Number.isNaN(deductions))
        return "Deductions must be a valid number.";

    if (deductions < 0)
        return "Deductions cannot be negative.";

    return "";
}

// ===========================
// Compute Net Salary
// ===========================
export function computeNetSalary(
    basic,
    allowance,
    deductions
) {
    return (
        Number(basic || 0) +
        Number(allowance || 0) -
        Number(deductions || 0)
    );
}

// ===========================
// Currency Formatter
// ===========================
export function formatCurrency(value) {
    return new Intl.NumberFormat(
        "en-PH",
        {
            style: "currency",
            currency: "PHP",
        }
    ).format(Number(value || 0));
}