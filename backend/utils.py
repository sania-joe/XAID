"""
Utility functions for backend operations
"""

import os
import logging
from functools import wraps
from flask import request, jsonify
from werkzeug.utils import secure_filename

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ==========================
# Custom Exceptions
# ==========================

class APIError(Exception):
    """Base exception for API errors"""
    def __init__(self, message, status_code=400, error_code=None):
        self.message = message
        self.status_code = status_code
        self.error_code = error_code or 'API_ERROR'

    def to_dict(self):
        return {
            'success': False,
            'error': self.error_code,
            'message': self.message,
        }


class ValidationError(APIError):
    """Raised when input validation fails"""
    def __init__(self, message):
        super().__init__(message, 400, 'VALIDATION_ERROR')


class AuthenticationError(APIError):
    """Raised when authentication fails"""
    def __init__(self, message='Authentication failed'):
        super().__init__(message, 401, 'AUTHENTICATION_ERROR')


class AuthorizationError(APIError):
    """Raised when user lacks permissions"""
    def __init__(self, message='Not authorized'):
        super().__init__(message, 403, 'AUTHORIZATION_ERROR')


class NotFoundError(APIError):
    """Raised when resource not found"""
    def __init__(self, resource='Resource'):
        super().__init__(f'{resource} not found', 404, 'NOT_FOUND')


# ==========================
# Decorators
# ==========================

def require_token(f):
    """Decorator to require and verify Firebase token"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        from firebase_service import verify_firebase_token
        
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            raise AuthenticationError('Missing Authorization header')

        try:
            token = auth_header.split(' ')[1]
        except IndexError:
            raise AuthenticationError('Invalid Authorization header format')

        decoded_token = verify_firebase_token(token)
        if not decoded_token:
            raise AuthenticationError('Invalid or expired token')

        # Pass user info to route
        kwargs['user_id'] = decoded_token.get('uid')
        kwargs['user_email'] = decoded_token.get('email')
        return f(*args, **kwargs)

    return decorated_function


def handle_errors(f):
    """Decorator to handle API errors and return proper JSON responses"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except APIError as e:
            logger.warning(f'{e.error_code}: {e.message}')
            return jsonify(e.to_dict()), e.status_code
        except Exception as e:
            logger.error(f'Unexpected error: {str(e)}')
            return jsonify({
                'success': False,
                'error': 'INTERNAL_ERROR',
                'message': 'An unexpected error occurred',
            }), 500

    return decorated_function


# ==========================
# File Utilities
# ==========================

ALLOWED_EXTENSIONS = {'jpeg', 'png', 'jpg', 'gif', 'tiff', 'bmp', 'jfif', 'webp'}


def allowed_file(filename, allowed_exts=None):
    """Check if file extension is allowed"""
    if allowed_exts is None:
        allowed_exts = ALLOWED_EXTENSIONS
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_exts


def save_upload_file(file, upload_folder):
    """
    Save uploaded file and return secure filename
    
    Args:
        file: Flask FileStorage object
        upload_folder: Path to upload folder
        
    Returns:
        Secure filename or raises ValidationError
    """
    if not file or file.filename == '':
        raise ValidationError('No file selected')

    if not allowed_file(file.filename):
        raise ValidationError(f'File type not allowed. Allowed types: {", ".join(ALLOWED_EXTENSIONS)}')

    filename = secure_filename(file.filename)
    if not filename:
        raise ValidationError('Invalid filename')

    filepath = os.path.join(upload_folder, filename)
    os.makedirs(upload_folder, exist_ok=True)
    file.save(filepath)

    logger.info(f'File saved: {filename}')
    return filename, filepath


# ==========================
# Response Helpers
# ==========================

def success_response(data=None, message='Success', status_code=200):
    """Create a success response"""
    response = {
        'success': True,
        'message': message,
    }
    if data:
        response['data'] = data
    return jsonify(response), status_code


def error_response(error, message=None, status_code=400):
    """Create an error response"""
    if isinstance(error, APIError):
        return jsonify(error.to_dict()), error.status_code
    return jsonify({
        'success': False,
        'error': error,
        'message': message or error,
    }), status_code


# ==========================
# Validation Helpers
# ==========================

def validate_required_fields(data, required_fields):
    """
    Validate that required fields are present in data
    
    Args:
        data: Dict to validate
        required_fields: List of field names
        
    Raises:
        ValidationError: If any required field is missing
    """
    missing = [field for field in required_fields if not data.get(field)]
    if missing:
        raise ValidationError(f'Missing required fields: {", ".join(missing)}')


def validate_email_format(email):
    """
    Validate email format
    
    Args:
        email: Email string
        
    Raises:
        ValidationError: If email format is invalid
    """
    import re
    pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    if not re.match(pattern, email):
        raise ValidationError('Invalid email format')


# ==========================
# Logging Helpers
# ==========================

def log_action(action, user_id, details=None):
    """Log user actions for audit trail"""
    log_msg = f'[{action}] User: {user_id}'
    if details:
        log_msg += f' | {details}'
    logger.info(log_msg)
