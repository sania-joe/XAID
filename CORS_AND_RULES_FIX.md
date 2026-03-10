# Firebase Storage & Firestore Rules Fix

Your upload is failing due to CORS (Cross-Origin Resource Sharing) policy — the browser is blocking the request to Firebase Storage because the bucket doesn't have the right CORS headers configured.

## Quick Fix Steps

### Step 1: Set CORS on Firebase Storage Bucket

You have two options:

#### Option A: Using GCP Console (Easiest)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select project `x-aid-bdcbc`
3. Navigate to **Storage** → **Browser**
4. Click bucket `x-aid-bdcbc.appspot.com`
5. Click **Buckets** (top) → select bucket → click **Edit CORS configuration** (right panel)
6. Replace the existing CORS config with the contents of `cors.json` in this repo:
   ```json
   [
     {
       "origin": ["http://localhost:3000"],
       "method": ["GET", "HEAD", "PUT", "POST", "DELETE", "OPTIONS"],
       "responseHeader": ["Content-Type", "x-goog-resumable-range", "x-goog-resumable", "Authorization"],
       "maxAgeSeconds": 3600
     }
   ]
   ```
7. Click **Save**
8. Wait ~30 seconds for the change to propagate

#### Option B: Using gsutil (if installed)
1. Install Google Cloud SDK if not already: https://cloud.google.com/sdk/docs/install
2. Authenticate:
   ```powershell
   gcloud auth login
   gcloud config set project x-aid-bdcbc
   ```
3. Apply CORS from the repo file:
   ```powershell
   cd "D:\Programs\X-AID\X-AID\X-AID"
   gsutil cors set cors.json gs://x-aid-bdcbc.appspot.com
   ```

### Step 2: Update Firebase Storage Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project `x-aid-bdcbc` → **Storage** → **Rules**
3. Replace with:
   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /{allPaths=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```
4. Click **Publish**

### Step 3: Update Firestore Rules (Optional but Recommended)

1. Go to **Firestore Database** → **Rules**
2. Replace with:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /allUsers/{userId} {
         allow read: if request.auth != null;
         allow write: if request.auth != null && request.auth.uid == userId;
       }
       match /consultations/{docId} {
         allow read: if request.auth != null;
         allow create: if request.auth != null;
         allow update: if request.auth != null && 
           (request.auth.uid == resource.data.patientId || 
            request.auth.uid == resource.data.doctorId);
       }
     }
   }
   ```
3. Click **Publish**

### Step 4: Test the Upload

1. Return to browser, refresh (Ctrl+F5 or Cmd+Shift+R)
2. Go to **Patient Dashboard** → **My Consultations** → click **Upload PDF Report**
3. Select a PDF file
4. **Watch DevTools Console** — you should see:
   - "Starting resumable upload to Firebase Storage..."
   - "Upload progress: X%" (progressive messages)
   - "Download URL: https://firebasestorage.googleapis.com/..." (success!)
   - No red CORS errors

5. **Check Firebase**:
   - Firestore → `consultations` → open the document → verify `files` array contains the new entry
   - Storage → `consultations/{consultationId}/reports/` → file should appear

### Step 5: Doctor Can View Files

Once the file uploads:
1. Switch to **Doctor Dashboard**
2. Go to **Patients** tab
3. Find the patient → click **View files**
4. A modal opens showing all uploaded files with download links

---

## Troubleshooting

| Error | Cause | Fix |
|-------|-------|-----|
| "CORS policy: Response to preflight..." | Bucket CORS not configured | Apply Step 1 above |
| "Permission denied" | Firebase Storage rules too restrictive | Apply Step 2 above |
| "Failed to update consultation document" | Firestore rules block patient write | Apply Step 3 above |
| File uploaded but doctor can't see it | Doctor code not reading updated Firestore | File is in Storage; refresh Doctor Dashboard |

---

## For Production

Before deploying to production:
- Restrict CORS origin to your production domain (e.g., `["https://myapp.com"]`)
- Tighten Storage rules to only allow writes to user's own consultation
- Tighten Firestore rules to match your security model (above is permissive)
- Use signed URLs or backend validation for sensitive files
