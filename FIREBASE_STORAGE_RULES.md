# Firebase Storage Security Rules Setup

## Issue
PDF upload may be failing due to restrictive Firestore Security Rules or missing Storage Rules.

## Solution

### Option 1: Update Firebase Storage Rules (Recommended for Development)

1. Go to **Firebase Console** → Your Project → **Storage** → **Rules**
2. Replace the rules with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow authenticated users to read all files
    match /{allPaths=**} {
      allow read: if request.auth != null;
    }
    
    // Allow authenticated users to upload to their consultation directory
    match /consultations/{consultationId}/reports/{filename} {
      allow write: if request.auth != null;
    }
    
    // Allow any authenticated user to upload to analysis
    match /analysis/{analysisId}/{allPaths=**} {
      allow write: if request.auth != null;
      allow read: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

### Option 2: Update Firestore Rules (If Upload Still Fails)

1. Go to **Firestore Database** → **Rules**
2. Make sure consultations collection allows users to update (add files array):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /allUsers/{userId} {
      allow read, update, write: if request.auth.uid == userId;
    }
    
    // Allow users to update their consultations
    match /consultations/{consultationId} {
      allow read, write: if request.auth.uid == resource.data.patientId || request.auth.uid == resource.data.doctorId;
      allow create: if request.auth != null;
      allow update: if (request.auth.uid == resource.data.patientId || request.auth.uid == resource.data.doctorId)
                      && (request.resource.data.keys().hasOnly(resource.data.keys().concat(['files', 'updatedAt'])));
    }
  }
}
```

## Debugging Steps

1. **Open Browser Console** (F12)
2. Try uploading a PDF report
3. Check console output - you should see logs like:
   - `Starting upload...`
   - `Upload path: consultations/...`
   - `Uploading file to Firebase Storage...`
   - `File uploaded successfully`
   - `Updating consultation document...`

### Common Error Messages & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `storage/unauthorized` | Storage rules deny write | Update Storage Rules above |
| `storage/permission-denied` | Firestore rules deny update | Update Firestore Rules above |
| `storage/retry-limit-exceeded` | Network timeout | Retry or check network |
| `Failed to upload report: Permission denied` | Rules issue | Verify rules are published |

## Testing the Fix

1. Open **Patient Dashboard**
2. Go to **My Consultations**
3. Click **Upload PDF Report**
4. Select a small PDF file
5. Open **Browser Console** (F12) and watch for the debug logs
6. If successful, you'll see:
   - Green success toast
   - File appears in the consultation

## Additional Notes

- For **production**, make the Storage rules more restrictive (e.g., check patientId)
- Files are stored in `consultations/{consultationId}/reports/{timestamp}_{filename}.pdf`
- Download URLs are valid for 7 days by default
- Maximum file size validated on client: 10MB
