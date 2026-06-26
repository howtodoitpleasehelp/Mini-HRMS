// ===========================
// Validate Attendance Date
// ===========================
export function validateDate(date) {

    if (!date) {
        return "Attendance date is required.";
    }

    const selectedDate = new Date(`${date}T00:00:00`);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate > today) {
        return "Attendance date cannot be in the future.";
    }

    return "";
}

// ===========================
// Validate Attendance Type
// ===========================
export function validateAttendanceType(type) {

    const allowed = [
        "Present",
        "Absent",
        "On Leave",
    ];

    if (!type) {
        return "Attendance type is required.";
    }

    if (!allowed.includes(type)) {
        return "Invalid attendance type.";
    }

    return "";
}

// ===========================
// Validate Time In / Time Out
// ===========================
export function validateTime(
    attendanceType,
    timeIn,
    timeOut
) {

    // No time required
    if (
        attendanceType === "Absent" ||
        attendanceType === "On Leave"
    ) {
        return "";
    }

    if (!timeIn) {
        return "Time In is required.";
    }

    if (!timeOut) {
        return "Time Out is required.";
    }

    if (timeOut <= timeIn) {
        return "Time Out must be later than Time In.";
    }

    return "";
}