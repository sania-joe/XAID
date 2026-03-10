import axios from 'axios';
import toast from 'react-hot-toast';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds for file uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens
api.interceptors.request.use(
  async (config) => {
    // Get Firebase ID token instead of backend token
    const { auth } = await import('../firebase');
    const { getIdToken } = await import('firebase/auth');
    
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const token = await getIdToken(currentUser);
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting Firebase token:', error);
      // Fallback to stored token if available
      const storedToken = localStorage.getItem('authToken');
      if (storedToken) {
        config.headers.Authorization = `Bearer ${storedToken}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    const serverMsg = error.response?.data?.message || error.response?.data?.error;

    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      toast.error('Access denied. Please check your permissions.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please check your connection.');
    } else {
      toast.error(serverMsg || 'An error occurred. Please try again.');
    }
    
    return Promise.reject(new Error(serverMsg || error.message || 'Request failed'));
  }
);

// API Endpoints
export const endpoints = {
  // Authentication
  login: '/auth/login',
  register: '/auth/register',
  logout: '/auth/logout',
  refresh: '/auth/refresh',
  
  // Analysis
  analyze: '/analyze',
  analyzeXray: '/analyze/xray',
  analyzeAudio: '/analyze/audio',
  
  // File Upload
  uploadXray: '/upload/xray',
  uploadAudio: '/upload/audio',
  
  // Results
  getResults: '/results',
  getXaiVisualizations: '/results/xai',
  downloadReport: '/results/download',
  
  // History
  getHistory: '/history',
  deleteAnalysis: '/history',
  
  // User
  profile: '/user/profile',
  updateProfile: '/user/profile',
  
  // Health Check
  health: '/health',
  
  // Doctors & Consultations
  getDoctors: '/doctors',
  createConsultation: '/consultations',
  getConsultations: '/consultations',
  uploadConsultationFiles: '/consultations',
  updateConsultationNotes: '/consultations',
  getDoctorPatients: '/doctors',
  
  // Credentials
  createUserCredentials: '/credentials/user/create',
  createDoctorCredentials: '/credentials/doctor/create',
  recordUserLogin: '/credentials/user/login',
  recordDoctorLogin: '/credentials/doctor/login',
};

// API Service Functions
export const apiService = {
  // Health Check
  async healthCheck() {
    try {
      const response = await api.get(endpoints.health);
      return response.data;
    } catch (error) {
      throw new Error('Backend service is unavailable');
    }
  },

  // Authentication
  async login(credentials) {
    try {
      const response = await api.post(endpoints.login, credentials);
      const { token, user } = response.data;
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async register(userData) {
    try {
      const response = await api.post(endpoints.register, userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async logout() {
    try {
      await api.post(endpoints.logout);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    }
  },

  // File Upload with Progress
  async uploadFile(file, type, onProgress) {
    try {
      const formData = new FormData();
      formData.append(type, file);
      
      const response = await api.post(`/upload/${type}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress?.(percentCompleted);
        },
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Analysis
  async analyzeMedicalData(xrayFile, audioFile = null, onProgress) {
    try {
      const formData = new FormData();
      formData.append('xray', xrayFile);
      
      if (audioFile) {
        formData.append('audio', audioFile);
      }
      
      const response = await api.post(endpoints.analyze, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress?.(percentCompleted);
        },
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get Analysis Results
  async getResults(analysisId) {
    try {
      const response = await api.get(`${endpoints.getResults}/${analysisId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get XAI Visualizations
  async getXaiVisualizations(analysisId) {
    try {
      const response = await api.get(`${endpoints.getXaiVisualizations}/${analysisId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Download Report
  async downloadReport(analysisId, format = 'pdf') {
    try {
      const response = await api.get(`${endpoints.downloadReport}/${analysisId}`, {
        params: { format },
        responseType: 'blob',
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `x-aid-report-${analysisId}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (error) {
      throw error;
    }
  },

  // History
  async getHistory(page = 1, limit = 10, filters = {}) {
    try {
      const response = await api.get(endpoints.getHistory, {
        params: { page, limit, ...filters },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async deleteAnalysis(analysisId) {
    try {
      await api.delete(`${endpoints.deleteAnalysis}/${analysisId}`);
      return true;
    } catch (error) {
      throw error;
    }
  },

  // User Profile
  async getProfile() {
    try {
      const response = await api.get(endpoints.profile);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async updateProfile(profileData) {
    try {
      const response = await api.put(endpoints.updateProfile, profileData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Doctors & Consultations
  async getDoctors() {
    try {
      const response = await api.get(endpoints.getDoctors);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async createConsultation(doctorId) {
    try {
      const response = await api.post(endpoints.createConsultation, { doctor_id: doctorId });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async getConsultations() {
    try {
      const response = await api.get(endpoints.getConsultations);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async uploadConsultationFiles(consultationId, xrayFile, audioFile = null) {
    try {
      const formData = new FormData();
      if (xrayFile) formData.append('xray', xrayFile);
      if (audioFile) formData.append('audio', audioFile);
      
      const response = await api.post(
        `${endpoints.uploadConsultationFiles}/${consultationId}/files`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async updateConsultationNotes(consultationId, notes, status = 'active') {
    try {
      const response = await api.put(
        `${endpoints.updateConsultationNotes}/${consultationId}/notes`,
        { notes, status }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async getDoctorPatients(doctorId) {
    try {
      const response = await api.get(`${endpoints.getDoctorPatients}/${doctorId}/patients`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Credentials Management
  async createUserCredentials(userData) {
    try {
      const response = await api.post(endpoints.createUserCredentials, userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async createDoctorCredentials(doctorData) {
    try {
      const response = await api.post(endpoints.createDoctorCredentials, doctorData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async recordUserLogin() {
    try {
      const response = await api.post(endpoints.recordUserLogin);
      return response.data;
    } catch (error) {
      // Don't throw error for login recording - it's not critical
      console.warn('Failed to record user login:', error);
      return null;
    }
  },

  async recordDoctorLogin() {
    try {
      const response = await api.post(endpoints.recordDoctorLogin);
      return response.data;
    } catch (error) {
      // Don't throw error for login recording - it's not critical
      console.warn('Failed to record doctor login:', error);
      return null;
    }
  },
};

// Utility Functions
export const authUtils = {
  isAuthenticated() {
    return !!localStorage.getItem('authToken');
  },

  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  getToken() {
    return localStorage.getItem('authToken');
  },
};

export default api;
