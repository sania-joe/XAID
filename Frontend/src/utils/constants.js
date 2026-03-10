/**
 * Application-wide constants
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  TIMEOUT: 30000, // 30 seconds
};

// Firebase Configuration
export const FIREBASE_CONFIG = {
  STORAGE_BUCKET: 'x-aid-bdcbc.appspot.com',
  ACTIVE_THRESHOLD_MS: 15 * 60 * 1000, // 15 minutes
};

// File Upload Configuration
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10 MB
  ALLOWED_TYPES: ['application/pdf'],
  ALLOWED_EXTENSIONS: ['.pdf'],
};

// User Roles
export const USER_ROLES = {
  PATIENT: 'user',
  DOCTOR: 'doctor',
};

// Consultation Status
export const CONSULTATION_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  COMPLETED: 'completed',
};

// Error Messages
export const ERROR_MESSAGES = {
  UPLOAD_PDF_ONLY: 'Please upload a PDF file only',
  UPLOAD_TOO_LARGE: 'File size must be less than 10MB',
  UPLOAD_MISSING_FILE: 'Error: Missing file or consultation ID',
  PERMISSION_DENIED: 'Permission denied: Check your Firestore rules.',
  STORAGE_UNAUTHORIZED: 'Permission denied. Check Firebase Storage rules.',
  RETRY_LIMIT: 'Upload failed: Network timeout. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  UPLOAD_SUCCESS: 'Report uploaded and shared with doctor!',
  NOTES_SAVED: 'Notes saved successfully',
  CONSULTATION_CREATED: 'Consultation request sent',
};

// Toast Duration (ms)
export const TOAST_DURATION = 4000;

// Routes
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  DOCTOR_DASHBOARD: '/doctor',
  PATIENT_DASHBOARD: '/patient',
};

// Collections
export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  DOCTORS: 'doctors',
  ALL_USERS: 'allUsers',
  CONSULTATIONS: 'consultations',
  USER_CREDENTIALS: 'user_credentials',
  DOCTOR_CREDENTIALS: 'doctor_credentials',
};

// Animation Defaults
export const ANIMATION_VARIANTS = {
  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  },
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
  },
};
