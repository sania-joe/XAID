import axios from 'axios';

// Configure axios defaults
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout for file uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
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
    return Promise.reject(error);
  }
);

// API endpoints
export const endpoints = {
  // Analysis endpoints
  analyze: '/analyze',
  analyzeXray: '/analyze/xray',
  analyzeAudio: '/analyze/audio',
  
  // File upload endpoints
  uploadXray: '/upload/xray',
  uploadAudio: '/upload/audio',
  
  // Results endpoints
  getResults: '/results',
  getXaiVisualizations: '/results/xai',
  
  // Health check
  health: '/health',
};

// API service functions
export const apiService = {
  // Health check
  async healthCheck() {
    try {
      const response = await api.get(endpoints.health);
      return response.data;
    } catch (error) {
      throw new Error('Backend service is unavailable');
    }
  },

  // Upload X-ray image
  async uploadXray(file) {
    try {
      const formData = new FormData();
      formData.append('xray', file);
      
      const response = await api.post(endpoints.uploadXray, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      throw new Error('Failed to upload X-ray image');
    }
  },

  // Upload audio file
  async uploadAudio(file) {
    try {
      const formData = new FormData();
      formData.append('audio', file);
      
      const response = await api.post(endpoints.uploadAudio, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      throw new Error('Failed to upload audio file');
    }
  },

  // Analyze medical data
  async analyzeMedicalData(xrayFile, audioFile = null) {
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
      });
      
      return response.data;
    } catch (error) {
      throw new Error('Failed to analyze medical data');
    }
  },

  // Get analysis results
  async getResults(analysisId) {
    try {
      const response = await api.get(`${endpoints.getResults}/${analysisId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to retrieve analysis results');
    }
  },

  // Get XAI visualizations
  async getXaiVisualizations(analysisId) {
    try {
      const response = await api.get(`${endpoints.getXaiVisualizations}/${analysisId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to retrieve XAI visualizations');
    }
  },

  // Analyze X-ray only
  async analyzeXrayOnly(file) {
    try {
      const formData = new FormData();
      formData.append('xray', file);
      
      const response = await api.post(endpoints.analyzeXray, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      throw new Error('Failed to analyze X-ray');
    }
  },

  // Analyze audio only
  async analyzeAudioOnly(file) {
    try {
      const formData = new FormData();
      formData.append('audio', file);
      
      const response = await api.post(endpoints.analyzeAudio, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      throw new Error('Failed to analyze audio');
    }
  },
};

// Mock data for development (remove in production)
export const mockData = {
  // Mock analysis results
  mockResults: {
    xray: {
      prediction: 'Normal',
      confidence: 0.92,
      diseases: [
        { name: 'Normal', probability: 0.92 },
        { name: 'Pneumonia', probability: 0.05 },
        { name: 'COVID-19', probability: 0.03 }
      ],
      heatmap: '/mock-heatmap.png'
    },
    audio: {
      prediction: 'Normal Breathing',
      confidence: 0.88,
      abnormalities: [
        { type: 'Wheezing', probability: 0.12 },
        { type: 'Crackles', probability: 0.08 }
      ],
      spectrogram: '/mock-spectrogram.png'
    },
    combined: {
      prediction: 'Normal',
      confidence: 0.94,
      explanation: 'Both X-ray and audio analysis indicate normal lung function with high confidence.'
    }
  },

  // Mock API delay
  delay: (ms = 3000) => new Promise(resolve => setTimeout(resolve, ms)),
};

export default api; 