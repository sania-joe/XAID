# Credentials Management System

This document describes the backend Firebase credential management system for users and doctors.

## Overview

The system maintains two separate Firestore collections to record login credentials:
- `user_credentials` - For patient/user login credentials
- `doctor_credentials` - For doctor login credentials

These collections store login-related information and are managed through backend API endpoints.

## Firestore Collections Structure

### `user_credentials` Collection

**Document ID**: Firebase UID

**Fields**:
- `uid` (string): Firebase User ID
- `email` (string): User's email address (lowercase, trimmed)
- `name` (string): User's full name
- `role` (string): Always "user"
- `isActive` (boolean): Account active status (default: true)
- `createdAt` (timestamp): Account creation timestamp
- `updatedAt` (timestamp): Last update timestamp
- `lastLogin` (timestamp): Last login timestamp (null initially)
- `phone` (string, optional): User's phone number
- `address` (string, optional): User's address

### `doctor_credentials` Collection

**Document ID**: Firebase UID

**Fields**:
- `uid` (string): Firebase User ID
- `email` (string): Doctor's email address (lowercase, trimmed)
- `name` (string): Doctor's full name
- `role` (string): Always "doctor"
- `isActive` (boolean): Account active status (default: true)
- `createdAt` (timestamp): Account creation timestamp
- `updatedAt` (timestamp): Last update timestamp
- `lastLogin` (timestamp): Last login timestamp (null initially)
- `license` (string, optional): Medical license number
- `specialization` (string, optional): Medical specialization
- `phone` (string, optional): Doctor's phone number
- `hospital` (string, optional): Associated hospital/clinic

## Backend Functions

### User Credentials Functions

Located in `backend/firebase_service.py`:

1. **`create_user_credentials(uid, email, name, additional_data=None)`**
   - Creates a new user credentials record in Firestore
   - Returns: `True` if successful, `False` otherwise

2. **`get_user_credentials(uid)`**
   - Retrieves user credentials by UID
   - Returns: User credentials dict or `None` if not found

3. **`update_user_credentials(uid, update_data)`**
   - Updates user credentials fields
   - Automatically updates `updatedAt` timestamp
   - Returns: `True` if successful, `False` otherwise

4. **`record_user_login(uid)`**
   - Records the current timestamp as last login
   - Returns: `True` if successful, `False` otherwise

5. **`get_all_user_credentials()`**
   - Retrieves all user credentials from Firestore
   - Returns: List of user credential documents

### Doctor Credentials Functions

Located in `backend/firebase_service.py`:

1. **`create_doctor_credentials(uid, email, name, additional_data=None)`**
   - Creates a new doctor credentials record in Firestore
   - Returns: `True` if successful, `False` otherwise

2. **`get_doctor_credentials(uid)`**
   - Retrieves doctor credentials by UID
   - Returns: Doctor credentials dict or `None` if not found

3. **`update_doctor_credentials(uid, update_data)`**
   - Updates doctor credentials fields
   - Automatically updates `updatedAt` timestamp
   - Returns: `True` if successful, `False` otherwise

4. **`record_doctor_login(uid)`**
   - Records the current timestamp as last login
   - Returns: `True` if successful, `False` otherwise

5. **`get_all_doctor_credentials()`**
   - Retrieves all doctor credentials from Firestore
   - Returns: List of doctor credential documents

## API Endpoints

All endpoints require Firebase ID token in the `Authorization` header:
```
Authorization: Bearer <firebase_id_token>
```

### User Credentials Endpoints

#### Create User Credentials
- **POST** `/api/credentials/user/create`
- **Body** (JSON):
  ```json
  {
    "name": "John Doe",
    "phone": "+1234567890",
    "address": "123 Main St"
  }
  ```
- **Response**: `201 Created` with `uid` and success message

#### Get User Credentials
- **GET** `/api/credentials/user/<uid>`
- **Response**: `200 OK` with user credentials object, or `404 Not Found`

#### Update User Credentials
- **PUT** `/api/credentials/user/<uid>`
- **Body** (JSON): Fields to update (cannot update `uid`, `createdAt`, `id`)
- **Response**: `200 OK` with success message

#### Record User Login
- **POST** `/api/credentials/user/login`
- **Response**: `200 OK` with success message

#### Get All User Credentials
- **GET** `/api/credentials/users/all`
- **Response**: `200 OK` with list of all users and count

### Doctor Credentials Endpoints

#### Create Doctor Credentials
- **POST** `/api/credentials/doctor/create`
- **Body** (JSON):
  ```json
  {
    "name": "Dr. Jane Smith",
    "license": "MD12345",
    "specialization": "Cardiology",
    "phone": "+1234567890",
    "hospital": "General Hospital"
  }
  ```
- **Response**: `201 Created` with `uid` and success message

#### Get Doctor Credentials
- **GET** `/api/credentials/doctor/<uid>`
- **Response**: `200 OK` with doctor credentials object, or `404 Not Found`

#### Update Doctor Credentials
- **PUT** `/api/credentials/doctor/<uid>`
- **Body** (JSON): Fields to update (cannot update `uid`, `createdAt`, `id`)
- **Response**: `200 OK` with success message

#### Record Doctor Login
- **POST** `/api/credentials/doctor/login`
- **Response**: `200 OK` with success message

#### Get All Doctor Credentials
- **GET** `/api/credentials/doctors/all`
- **Response**: `200 OK` with list of all doctors and count

## Usage Examples

### Creating User Credentials

```python
from firebase_service import create_user_credentials

# After user signs up with Firebase Auth
uid = "firebase_uid_here"
email = "user@example.com"
name = "John Doe"
additional_data = {
    "phone": "+1234567890",
    "address": "123 Main St"
}

success = create_user_credentials(uid, email, name, additional_data)
```

### Recording Login

```python
from firebase_service import record_user_login, record_doctor_login

# Record user login
record_user_login(uid)

# Record doctor login
record_doctor_login(uid)
```

### Using API Endpoints

```javascript
// Create user credentials
const response = await fetch('http://localhost:8000/api/credentials/user/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${firebaseIdToken}`
  },
  body: JSON.stringify({
    name: 'John Doe',
    phone: '+1234567890'
  })
});

// Record login
await fetch('http://localhost:8000/api/credentials/user/login', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${firebaseIdToken}`
  }
});
```

## Security Notes

1. **Authentication Required**: All endpoints require a valid Firebase ID token
2. **Authorization**: Users can only update their own credentials (checked via UID)
3. **Token Verification**: All tokens are verified using Firebase Admin SDK
4. **Data Validation**: Email addresses are normalized (lowercase, trimmed)
5. **Immutable Fields**: `uid`, `createdAt`, and `id` cannot be updated via API

## Integration with Existing System

These credential collections work alongside:
- Firebase Authentication (handles actual password authentication)
- `users` and `doctors` collections (general user data)
- `allUsers` collection (unified querying)

The credential collections specifically focus on login-related metadata and tracking.

## Firestore Security Rules

Add these rules to your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // User credentials
    match /user_credentials/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Doctor credentials
    match /doctor_credentials/{doctorId} {
      allow read: if request.auth != null && request.auth.uid == doctorId;
      allow write: if request.auth != null && request.auth.uid == doctorId;
    }
    
    // Admin access (optional - add admin role check)
    match /user_credentials/{document=**} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /doctor_credentials/{document=**} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

## Notes

- These collections are separate from the existing `users` and `doctors` collections
- The credential collections focus specifically on login tracking and metadata
- Actual password authentication is handled by Firebase Authentication
- All timestamps are managed automatically by Firestore
