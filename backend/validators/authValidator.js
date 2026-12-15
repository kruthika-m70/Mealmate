/**
 * Authentication Validators
 * Validates request payload for registration and login endpoints.
 */

// RFC 5322 compliant regex for standard email format validation
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/**
 * Validates registration request body
 * @param {object} data
 * @param {string} data.fullName
 * @param {string} data.email
 * @param {string} data.password
 * @param {string} data.confirmPassword
 * @returns {{ isValid: boolean, message?: string }}
 */
const validateRegisterInput = (data) => {
  const { fullName, email, password, confirmPassword } = data || {};

  if (!fullName || !fullName.trim()) {
    return { isValid: false, message: 'Full name is required.' };
  }

  if (fullName.trim().length < 2) {
    return { isValid: false, message: 'Full name must be at least 2 characters long.' };
  }

  if (fullName.trim().length > 100) {
    return { isValid: false, message: 'Full name must not exceed 100 characters.' };
  }

  if (!email || !email.trim()) {
    return { isValid: false, message: 'Email address is required.' };
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    return { isValid: false, message: 'Please provide a valid email address (e.g., user@example.com).' };
  }

  if (email.trim().length > 150) {
    return { isValid: false, message: 'Email address must not exceed 150 characters.' };
  }

  if (!password) {
    return { isValid: false, message: 'Password is required.' };
  }

  if (password.length < 8) {
    return { isValid: false, message: 'Password must be at least 8 characters long.' };
  }

  if (!confirmPassword) {
    return { isValid: false, message: 'Please confirm your password.' };
  }

  if (password !== confirmPassword) {
    return { isValid: false, message: 'Passwords do not match. Please re-enter your password.' };
  }

  return { isValid: true };
};

/**
 * Validates login request body
 * @param {object} data
 * @param {string} data.email
 * @param {string} data.password
 * @returns {{ isValid: boolean, message?: string }}
 */
const validateLoginInput = (data) => {
  const { email, password } = data || {};

  if (!email || !email.trim()) {
    return { isValid: false, message: 'Email address is required.' };
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    return { isValid: false, message: 'Please provide a valid email address format.' };
  }

  if (!password) {
    return { isValid: false, message: 'Password is required.' };
  }

  return { isValid: true };
};

module.exports = {
  validateRegisterInput,
  validateLoginInput,
};

