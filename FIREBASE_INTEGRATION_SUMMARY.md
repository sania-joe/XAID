# Firebase Integration Summary

## ✅ What Has Been Done

Your X-AID application is now fully integrated with Firebase Authentication and Firestore! Here's what was implemented:

### Frontend Changes

1. **Firebase Configuration** (`firebase.js`)
   - Added Firestore initialization
   - Exported `db` for Firestore operations

2. **Sign Up** (`SignUpForm.js`)
   - Creates Firebase Auth user
   - Creates separate Firestore records in:
     - `users` collection (for patients)
     - `doctors` collection (for doctors)
     - `allUsers` collection (unified collection for easy querying)

3. **Login** (`LoginForm.js`)
   - Authenticates with Firebase Auth
   - Retrieves user data from Firestore
   - Validates role (user vs doctor)

4. **Auth Context** (`AuthContext.js`)
   - Syncs Firebase Auth state with Firestore
   - Automatically loads user role and data on login

5. **API Service** (`apiService.js`)
   - Updated to send Firebase ID tokens instead of backend tokens
   - Automatically refreshes tokens when needed

### Backend Changes

1. **Firebase Service** (`firebase_service.py`)
   - New service file for Firebase Admin SDK operations
   - Functions to verify tokens and get user data from Firestore

2. **Backend Authentication** (`app.py`)
   - Updated to accept Firebase ID tokens
   - Verifies tokens using Firebase Admin SDK
   - Retrieves user data from Firestore
   - Maintains backward compatibility with SQLite for consultations

3. **Dependencies** (`requirements.txt`)
   - Added `firebase-admin` and `python-dotenv`

## 📋 Firestore Collections Structure

### `users` Collection
- **Document ID**: Firebase UID
- **Fields**:
  - `uid`: Firebase UID
  - `name`: User's full name
  - `email`: User's email
  - `role`: "user" (for patients)
  - `createdAt`: Timestamp
  - `updatedAt`: Timestamp

### `doctors` Collection
- **Document ID**: Firebase UID
- **Fields**:
  - `uid`: Firebase UID
  - `name`: Doctor's full name
  - `email`: Doctor's email
  - `role`: "doctor"
  - `createdAt`: Timestamp
  - `updatedAt`: Timestamp

### `allUsers` Collection
- **Document ID**: Firebase UID
- **Fields**: Same as above
- **Purpose**: Unified collection for easy querying (e.g., listing all doctors)

## 🔧 Setup Instructions

### Step 1: Install Backend Dependencies

```bash
cd X-AID/backend
pip install -r requirements.txt
```

### Step 2: Get Firebase Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: `x-aid-bdcbc`
3. Project Settings → Service Accounts
4. Click "Generate new private key"
5. Save as `serviceAccountKey.json` in the `backend` directory

### Step 3: Create Backend .env File

```bash
cd X-AID/backend
touch .env
```

Add to `.env`:
```
FIREBASE_SERVICE_ACCOUNT_PATH=serviceAccountKey.json
X_AID_SECRET=your-secret-key-here
```

### Step 4: Update .gitignore

Make sure these are in `.gitignore`:
```
backend/.env
backend/serviceAccountKey.json
```

### Step 5: Test the Integration

1. **Start Backend**:
   ```bash
   cd X-AID/backend
   python app.py
   ```

2. **Start Frontend**:
   ```bash
   cd X-AID/Frontend
   npm start
   ```

3. **Test Sign Up**:
   - Create a new account (as user or doctor)
   - Check Firebase Console → Authentication → Users
   - Check Firebase Console → Firestore Database → `users` or `doctors` collection

4. **Test Login**:
   - Login with created account
   - Should redirect to appropriate dashboard based on role

## 🔐 Security Setup

### Firestore Security Rules

Add these rules in Firebase Console → Firestore Database → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Doctors can read/write their own data
    match /doctors/{doctorId} {
      allow read, write: if request.auth != null && request.auth.uid == doctorId;
    }
    
    // All authenticated users can read allUsers (for doctor listing)
    match /allUsers/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 🔄 How It Works

### Sign Up Flow

1. User fills signup form with role selection
2. Frontend creates Firebase Auth user
3. Frontend creates Firestore record in appropriate collection (`users` or `doctors`)
4. Also creates record in `allUsers` collection
5. User is logged in automatically

### Login Flow

1. User enters email/password and selects role
2. Frontend authenticates with Firebase Auth
3. Frontend retrieves user data from Firestore
4. Validates role matches selected role
5. User is logged in and redirected to appropriate dashboard

### API Request Flow

1. Frontend gets Firebase ID token from `auth.currentUser`
2. Sends token in `Authorization: Bearer <token>` header
3. Backend verifies token using Firebase Admin SDK
4. Backend retrieves user data from Firestore
5. Backend processes request with user context

## 📝 Important Notes

1. **Firebase UID vs Local DB ID**: 
   - Firebase UID is used for authentication and Firestore
   - Local SQLite DB still uses integer IDs for consultations/analyses
   - Backend automatically maps Firebase UID to local DB ID via email

2. **Backward Compatibility**:
   - Old SQLite user records still work
   - New users are created in both Firebase and local DB (if needed)

3. **Token Management**:
   - Firebase tokens are automatically refreshed by the frontend
   - Tokens expire after 1 hour (Firebase default)
   - Frontend automatically gets new token when needed

## 🐛 Troubleshooting

### "Could not initialize Firebase Admin SDK"
- Check that `serviceAccountKey.json` exists and path is correct in `.env`
- Verify the JSON file is valid

### "Token verification failed"
- Ensure frontend is sending Firebase ID token (not custom token)
- Check token hasn't expired
- Verify Firebase project ID matches

### "User record not found in Firestore"
- Check Firestore Database in Firebase Console
- Verify user was created during signup
- Check Firestore security rules

### "Role mismatch"
- User selected wrong role during login
- User's Firestore record has different role than selected

## ✅ Next Steps

1. ✅ Set up Firestore security rules (see above)
2. ✅ Test signup and login flows
3. ✅ Verify Firestore collections are created correctly
4. ⚠️ Consider migrating consultations to Firestore for better scalability
5. ⚠️ Set up Firebase App Check for additional security (production)

---

**Status**: ✅ Firebase integration complete! Your app now uses Firebase Authentication and Firestore for user management.
