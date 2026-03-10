# X-AID Backend

Flask-based backend for the X-AID lung disease detection system. Handles AI analysis, file uploads, and Firebase integration.

## 🛠️ Tech Stack

- **Framework**: Flask 2.3.3
- **ML/AI**: TensorFlow 2.14, Keras
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: Firebase Admin SDK
- **Storage**: Firebase Cloud Storage
- **Image Processing**: Pillow, NumPy
- **Security**: Werkzeug security utilities

## 📁 Project Structure

```
backend/
├── app.py                 # Main Flask application & routes
├── firebase_service.py    # Firebase Admin SDK integration
├── utils.py               # Utility functions & decorators
├── config.py              # Configuration & constants
├── requirements.txt       # Python dependencies
├── .env.example           # Environment variables template
├── app.db                 # SQLite database (generated)
├── inceptionv3_finetuned.keras  # Pre-trained model
└── static/
    └── uploads/           # User uploads directory
```

## 🚀 Getting Started

### Prerequisites

- Python 3.8+
- pip/poetry for package management
- Firebase service account key
- TensorFlow compatible GPU (optional, CPU works)

### Installation

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create virtual environment**:
   ```bash
   python -m venv .venv
   ```

3. **Activate virtual environment**:
   
   **Windows**:
   ```bash
   .venv\Scripts\activate
   ```
   
   **macOS/Linux**:
   ```bash
   source .venv/bin/activate
   ```

4. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

5. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set:
   - `FIREBASE_SERVICE_ACCOUNT_PATH`: Path to Firebase service account JSON
   - `X_AID_SECRET`: Secret key for token signing
   - `FLASK_ENV`: Set to `development` or `production`

6. **Start the server**:
   ```bash
   python app.py
   ```
   
   Server will run on `http://localhost:8000`

## 📡 API Endpoints

### Health Check

```
GET /api/health
```

Check if backend is running.

**Response**:
```json
{
  "status": "ok",
  "model_loaded": true,
  "timestamp": "2024-02-02T10:30:00Z"
}
```

### Image Analysis

```
POST /api/analyze/xray
Content-Type: multipart/form-data
Authorization: Bearer {token}
```

Analyze chest X-ray image.

**Parameters**:
- `xray` (file, required): JPEG, PNG, or other image formats

**Response**:
```json
{
  "success": true,
  "message": "Analysis complete",
  "data": {
    "predictions": [
      {
        "class": "normal",
        "confidence": 0.95
      }
    ],
    "processed_image": "base64_encoded_image",
    "model_used": "inceptionv3"
  }
}
```

### File Upload

```
POST /api/upload/xray
Content-Type: multipart/form-data
Authorization: Bearer {token}
```

Upload X-ray image for later analysis.

**Response**:
```json
{
  "success": true,
  "data": {
    "filename": "1701541234_chest_xray.jpg",
    "path": "static/uploads/1701541234_chest_xray.jpg"
  }
}
```

### Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error message"
}
```

Common error codes:
- `VALIDATION_ERROR` (400): Invalid input
- `AUTHENTICATION_ERROR` (401): Missing or invalid token
- `AUTHORIZATION_ERROR` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `INTERNAL_ERROR` (500): Server error

## 🔐 Authentication

All protected endpoints require Firebase ID token:

```python
@app.route('/api/protected', methods=['POST'])
@require_token
@handle_errors
def protected_route(user_id, user_email):
    # user_id and user_email are automatically injected
    return success_response({'user': user_id})
```

Token should be passed in Authorization header:
```
Authorization: Bearer {firebase_id_token}
```

## 🛠️ Utility Functions

### Error Handling (`utils.py`)

**Custom Exceptions**:
- `APIError` - Base exception
- `ValidationError` - Input validation failed
- `AuthenticationError` - Auth failed
- `AuthorizationError` - Permission denied
- `NotFoundError` - Resource not found

**Example**:
```python
from utils import ValidationError, success_response

if not email:
    raise ValidationError("Email is required")

return success_response({'data': result})
```

### Decorators (`utils.py`)

```python
@require_token              # Verify Firebase token
@handle_errors              # Wrap with error handling
def my_route(user_id, user_email):
    pass
```

### File Management (`utils.py`)

```python
from utils import save_upload_file, allowed_file

if not allowed_file(filename):
    raise ValidationError("File type not allowed")

filename, filepath = save_upload_file(file, UPLOAD_FOLDER)
```

### Validation (`utils.py`)

```python
from utils import validate_required_fields, validate_email_format

validate_required_fields(data, ['name', 'email'])
validate_email_format('test@example.com')
```

## 🔗 Firebase Integration (`firebase_service.py`)

### Functions

**Authentication**:
- `verify_firebase_token(token)` - Verify ID token
- `get_user_from_token(token)` - Extract user info from token

**User Management**:
- `get_user_from_firestore(uid, role=None)` - Fetch user
- `create_user_record(uid, user_data)` - Create user document
- `get_all_doctors()` - List all doctors

**Login Tracking**:
- `record_user_login(uid)` - Update last login timestamp
- `record_doctor_login(uid)` - Update doctor last login

### Example Usage

```python
from firebase_service import verify_firebase_token, record_user_login

token = request.headers.get('Authorization').split(' ')[1]
decoded = verify_firebase_token(token)

if decoded:
    record_user_login(decoded['uid'])
    user = get_user_from_firestore(decoded['uid'])
```

## 🎯 Configuration (`config.py`)

Key settings:

```python
SECRET_KEY              # For token signing
DEBUG                   # Enable/disable debug mode
MAX_CONTENT_LENGTH      # Max upload size (50MB default)
UPLOAD_FOLDER          # Directory for uploads
MODEL_PATH             # Path to ML model
DATABASE_URL           # SQLite connection string
FIREBASE_PROJECT_ID    # Firebase project
CORS_ORIGINS           # Allowed CORS origins
```

All configurable via environment variables or `config.py`.

## 📊 Database Schema

### Users Table

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL  -- 'user' or 'doctor'
);
```

Create migrations or use Alembic if needed.

## 🧪 Testing

### Manual API Testing

Using curl:

```bash
# Health check
curl http://localhost:8000/api/health

# With authentication
curl -H "Authorization: Bearer {token}" \
  http://localhost:8000/api/protected
```

Using Postman:
1. Set Authorization tab to "Bearer Token"
2. Paste Firebase ID token
3. Make requests to `http://localhost:8000/api/...`

## 📈 Performance Optimization

- **Model Caching**: ML model loaded once on startup
- **Request Timeouts**: 30-second default timeout
- **Upload Limits**: 50MB max file size
- **CORS Caching**: 3600-second max-age

## 🚢 Deployment

### Environment Setup

1. Set production environment variables
2. Update `CORS_ORIGINS` to production domain
3. Use strong `SECRET_KEY`
4. Set `DEBUG=False`

### Deployment Options

**Heroku**:
```bash
git push heroku main
```

**Google Cloud Run**:
```bash
gcloud run deploy x-aid-backend --source .
```

**AWS Elastic Beanstalk**:
```bash
eb create x-aid-env
```

**Docker** (Dockerfile):
```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]
```

## 🔍 Troubleshooting

| Issue | Solution |
|-------|----------|
| Firebase initialization fails | Check `FIREBASE_SERVICE_ACCOUNT_PATH` in `.env` |
| Model fails to load | Verify `inceptionv3_finetuned.keras` exists |
| CORS errors from frontend | Update `CORS_ORIGINS` in `config.py` or `.env` |
| 401 Unauthorized on protected routes | Verify Firebase token is valid and not expired |
| File upload fails | Check `uploads` folder permissions and `MAX_CONTENT_LENGTH` |

## 📚 Additional Resources

- [Flask Documentation](https://flask.palletsprojects.com)
- [TensorFlow/Keras Documentation](https://www.tensorflow.org)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [SQLAlchemy ORM](https://docs.sqlalchemy.org)

## 📄 License

MIT License - See LICENSE file for details

## 👥 Support

For backend issues and questions, please create a GitHub issue or contact the development team.
