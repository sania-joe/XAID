"""
Configuration and constants for backend application
"""

import os
from dotenv import load_dotenv

load_dotenv()

# ==========================
# Environment & Security
# ==========================

SECRET_KEY = os.environ.get('X_AID_SECRET', 'dev-secret-change-in-production')
DEBUG = os.environ.get('FLASK_DEBUG', 'False') == 'True'
ENV = os.environ.get('FLASK_ENV', 'development')

# ==========================
# File Upload Configuration
# ==========================

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'static', 'uploads')
MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50 MB
ALLOWED_EXTENSIONS = {'jpeg', 'png', 'jpg', 'gif', 'tiff', 'bmp', 'jfif', 'webp'}

# ==========================
# Model Configuration
# ==========================

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'inceptionv3_finetuned.keras')
MODEL_LOADED = False  # Will be set after model loads

# ==========================
# Database Configuration
# ==========================

DB_PATH = os.path.join(os.path.dirname(__file__), 'app.db')
DATABASE_URL = f'sqlite:///{DB_PATH}'

# ==========================
# Firebase Configuration
# ==========================

FIREBASE_SERVICE_ACCOUNT_PATH = os.environ.get('FIREBASE_SERVICE_ACCOUNT_PATH')
FIREBASE_PROJECT_ID = os.environ.get('FIREBASE_PROJECT_ID', 'x-aid-bdcbc')

# ==========================
# API Configuration
# ==========================

API_TIMEOUT = 30  # seconds
API_PREFIX = '/api'
CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000').split(',')

# ==========================
# Logging Configuration
# ==========================

LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO')
LOG_FORMAT = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'

# ==========================
# Analysis Configuration
# ==========================

ANALYSIS_CONFIDENCE_THRESHOLD = 0.5  # Minimum confidence for results
DEFAULT_ANALYSIS_MODEL = 'inceptionv3'

# ==========================
# Constants
# ==========================

ROLES = {
    'USER': 'user',
    'DOCTOR': 'doctor',
}

CONSULTATION_STATUS = {
    'PENDING': 'pending',
    'ACTIVE': 'active',
    'COMPLETED': 'completed',
}

HTTP_STATUS_CODES = {
    'OK': 200,
    'CREATED': 201,
    'BAD_REQUEST': 400,
    'UNAUTHORIZED': 401,
    'FORBIDDEN': 403,
    'NOT_FOUND': 404,
    'CONFLICT': 409,
    'INTERNAL_ERROR': 500,
}
