# Firebase Backend Setup Guide

This guide will help you set up Firebase Admin SDK for the backend to work with Firebase Authentication and Firestore.

## Prerequisites

1. Firebase project created (already done: `x-aid-bdcbc`)
2. Python 3.7+ installed
3. Backend dependencies installed

## Step 1: Install Backend Dependencies

```bash
cd X-AID/backend
pip install -r requirements.txt
```

This will install:
- `firebase-admin` - Firebase Admin SDK
- `python-dotenv` - For environment variables

## Step 2: Get Firebase Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `x-aid-bdcbc`
3. Click on the gear icon ⚙️ next to "Project Overview"
4. Select "Project settings"
5. Go to the "Service accounts" tab
6. Click "Generate new private key"
7. Save the JSON file (e.g., `serviceAccountKey.json`)
8. **IMPORTANT**: Keep this file secure and never commit it to version control!

## Step 3: Configure Backend

### Option A: Using Service Account Key File (Recommended)

1. Place the `serviceAccountKey.json` file in the `backend` directory
2. Create a `.env` file in the `backend` directory:

```bash
cd X-AID/backend
touch .env
```

3. Add to `.env`:

```
FIREBASE_SERVICE_ACCOUNT_PATH=serviceAccountKey.json
X_AID_SECRET=your-secret-key-here
```

### Option B: Using Application Default Credentials (GCP)

If you're running on Google Cloud Platform, you can use Application Default Credentials:

```bash
gcloud auth application-default login
```

Then leave `FIREBASE_SERVICE_ACCOUNT_PATH` empty in `.env`.

## Step 4: Update .gitignore

Make sure your `.gitignore` includes:

```
backend/.env
backend/serviceAccountKey.json
backend/*.json
!backend/package.json
```

## Step 5: Test the Setup

1. Start the backend server:

```bash
cd X-AID/backend
python app.py
```

2. You should see:
   - ✅ Model loaded successfully (if model file exists)
   - No Firebase initialization errors

3. Test authentication:
   - Create an account in the frontend
   - Check Firebase Console → Authentication → Users (should see new user)
   - Check Firebase Console → Firestore Database:
     - Should see `users` or `doctors` collection
     - Should see `allUsers` collection with the user record

## Firestore Collections Structure

The system creates the following collections:

### `users` Collection
- Stores patient/user records
- Document ID: Firebase UID
- Fields: `uid`, `name`, `email`, `role`, `createdAt`, `updatedAt`

### `doctors` Collection
- Stores doctor records
- Document ID: Firebase UID
- Fields: `uid`, `name`, `email`, `role`, `createdAt`, `updatedAt`

### `allUsers` Collection
- Unified collection for easy querying
- Document ID: Firebase UID
- Same fields as above

## Backend API Changes

The backend now:
1. Accepts Firebase ID tokens in the `Authorization: Bearer <token>` header
2. Verifies tokens using Firebase Admin SDK
3. Retrieves user data from Firestore
4. Maintains backward compatibility with SQLite for consultations and analyses

## Troubleshooting

### Error: "Could not initialize Firebase Admin SDK"

**Solution**: 
- Check that `FIREBASE_SERVICE_ACCOUNT_PATH` in `.env` points to the correct file
- Verify the service account JSON file is valid
- Check file permissions

### Error: "Token verification failed"

**Solution**:
- Ensure the frontend is sending the Firebase ID token (not a custom token)
- Check that the token hasn't expired
- Verify Firebase project ID matches

### Error: "User record not found in Firestore"

**Solution**:
- Check Firestore Database in Firebase Console
- Verify the user was created during signup
- Check Firestore security rules allow read access

## Security Notes

1. **Never commit** `serviceAccountKey.json` to version control
2. **Never commit** `.env` file with secrets
3. Use environment variables for production
4. Set up Firestore security rules to protect user data
5. Use Firebase App Check for additional security

## Firestore Security Rules Example

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own data
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Doctors can read their own data
    match /doctors/{doctorId} {
      allow read: if request.auth != null && request.auth.uid == doctorId;
      allow write: if request.auth != null && request.auth.uid == doctorId;
    }
    
    // All authenticated users can read allUsers (for doctor listing)
    match /allUsers/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Next Steps

1. Set up Firestore security rules (see above)
2. Configure Firebase App Check (optional, for production)
3. Set up Firebase Storage if you need file storage
4. Consider migrating consultations to Firestore for better scalability

---

**Status**: ✅ Backend is now integrated with Firebase Authentication and Firestore!
