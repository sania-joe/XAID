/**
 * Helper utilities for common operations
 */

import { ERROR_MESSAGES, SUCCESS_MESSAGES } from './constants';

/**
 * Format date to readable string
 * @param {Date|Timestamp} date - Date object or Firestore Timestamp
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
  if (!date) return '—';
  try {
    const dateObj = date.toDate ? date.toDate() : new Date(date);
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (e) {
    return '—';
  }
};

/**
 * Format date with time
 * @param {Date|Timestamp} date - Date object or Firestore Timestamp
 * @returns {string} Formatted date and time string
 */
export const formatDateTime = (date) => {
  if (!date) return '—';
  try {
    const dateObj = date.toDate ? date.toDate() : new Date(date);
    return dateObj.toLocaleString('en-US');
  } catch (e) {
    return '—';
  }
};

/**
 * Get error message based on Firebase error code
 * @param {Error} error - Error object with code property
 * @returns {string} User-friendly error message
 */
export const getErrorMessage = (error) => {
  const code = error?.code;

  switch (code) {
    case 'storage/unauthorized':
      return ERROR_MESSAGES.STORAGE_UNAUTHORIZED;
    case 'storage/retry-limit-exceeded':
      return ERROR_MESSAGES.RETRY_LIMIT;
    case 'permission-denied':
      return ERROR_MESSAGES.PERMISSION_DENIED;
    default:
      return error?.message || 'An unexpected error occurred';
  }
};

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} True if valid email format
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password - Password string
 * @returns {Object} { isValid, strength, message }
 */
export const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return {
      isValid: false,
      strength: 'weak',
      message: 'Password must be at least 6 characters',
    };
  }

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  let strength = 'weak';
  if (hasUppercase && hasLowercase && hasNumbers) {
    strength = 'strong';
  } else if ((hasUppercase && hasLowercase) || (hasNumbers && (hasUppercase || hasLowercase))) {
    strength = 'medium';
  }

  return {
    isValid: true,
    strength,
    message: `Strength: ${strength}`,
  };
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} length - Maximum length
 * @returns {string} Truncated text with ellipsis
 */
export const truncateText = (text, length = 50) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

/**
 * Get initials from name
 * @param {string} name - Full name
 * @returns {string} Initials (e.g., "AB")
 */
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

/**
 * Convert Firestore Timestamp to JavaScript Date
 * @param {Timestamp|Date} timestamp - Firestore Timestamp or Date
 * @returns {Date|null} JavaScript Date object or null
 */
export const toDateObject = (timestamp) => {
  if (!timestamp) return null;
  if (typeof timestamp.toDate === 'function') {
    return timestamp.toDate();
  }
  if (timestamp instanceof Date) {
    return timestamp;
  }
  try {
    return new Date(timestamp);
  } catch (e) {
    return null;
  }
};

/**
 * Check if user is online (last login within threshold)
 * @param {Date|Timestamp} lastLogin - Last login timestamp
 * @param {number} thresholdMs - Threshold in milliseconds (default: 15 min)
 * @returns {boolean} True if user is online
 */
export const isUserOnline = (lastLogin, thresholdMs = 15 * 60 * 1000) => {
  if (!lastLogin) return false;
  const date = toDateObject(lastLogin);
  if (!date) return false;
  return Date.now() - date.getTime() <= thresholdMs;
};
