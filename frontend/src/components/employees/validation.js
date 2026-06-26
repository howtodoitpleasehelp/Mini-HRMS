// =========================
// Employee ID
// =========================
export const sanitizeEmployeeID = (value) =>
  value.replace(/\D/g, "").slice(0, 11);

export const validateEmployeeID = (id) => {
  if (!id)
    return "Employee ID is required.";

  if (!/^\d{1,11}$/.test(id))
    return "Employee ID must contain only numbers (max 11 digits).";

  return "";
};

// =========================
// Employee Name
// =========================

export const capitalizeName = (name) => {
  return name
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map(
      word =>
        word.charAt(0).toUpperCase() +
        word.slice(1).toLowerCase()
    )
    .join(" ");
};

export const validateEmployeeName = (name) => {

  const regex =
    /^[A-Za-z.'-]+(?: [A-Za-z.'-]+)+$/;

  if (!name.trim())
    return "Employee name is required.";

  if (!regex.test(name.trim()))
    return "Enter at least first and last name. Only letters, apostrophe ('), period (.), and hyphen (-) are allowed.";

  return "";
};

// =========================
// Email
// =========================

export const validateEmail = (email) => {

  const regex =
    /^(?!\.)(?!.*\.\.)[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;

  if (!email)
    return "Email is required.";

  if (!regex.test(email))
    return "Invalid email address.";

  return "";
};

// =========================
// Contact Number
// =========================

export const sanitizePhone = (phone) =>
  phone.replace(/\D/g, "").slice(0, 9);

export const validatePhone = (countryCode, phone) => {

  if (!phone)
    return "Phone number is required.";

  if (countryCode === "+63") {

    if (!/^\d{9}$/.test(phone))
      return "Philippine mobile number must contain exactly 9 digits.";

  }

  return "";
};

export const formatE164 = (countryCode, phone) =>
  `${countryCode}${phone}`;

// =========================
// Date
// =========================

export const validateDate = (date) => {

  if (!date)
    return "Date hired is required.";

  const selected = new Date(date);

  const today = new Date();

  if (selected > today)
    return "Date hired cannot be in the future.";

  return "";
};