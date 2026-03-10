// Configuration file for X-AID Frontend
const config = {
  // API Configuration
  API_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  
  // Development Settings
  ENVIRONMENT: process.env.REACT_APP_ENVIRONMENT || 'development',
  DEBUG: process.env.REACT_APP_DEBUG === 'true',
  
  // Feature Flags
  ENABLE_CAMERA: process.env.REACT_APP_ENABLE_CAMERA !== 'false',
  ENABLE_AUDIO_RECORDING: process.env.REACT_APP_ENABLE_AUDIO_RECORDING !== 'false',
  ENABLE_XAI_VISUALIZATIONS: process.env.REACT_APP_ENABLE_XAI_VISUALIZATIONS !== 'false',
  
  // File Upload Settings
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp', 'image/tiff'],
  ALLOWED_AUDIO_TYPES: ['audio/wav', 'audio/mp3', 'audio/m4a', 'audio/aac'],
  
  // Analysis Settings
  ANALYSIS_TIMEOUT: 30000, // 30 seconds
  MAX_RETRIES: 3,
  
  // UI Settings
  ANIMATION_DURATION: 300,
  TOAST_DURATION: 4000,
  
  // Mock Data (for development)
  USE_MOCK_DATA: process.env.REACT_APP_USE_MOCK_DATA === 'true',
  MOCK_DELAY: 3000, // 3 seconds
};

export default config; 