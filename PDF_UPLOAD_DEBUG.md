# PDF Upload Debug Guide

## Changes Made

1. **Better State Tracking**: Added `uploadingId` state to show "Uploading..." while file uploads
2. **Improved File Input**: Changed from label-based to button + ref pattern — more reliable
3. **Enhanced Error Messages**: Shows specific errors (Storage rules, Firestore rules, network, etc.)
4. **Console Logging**: Detailed logs show exactly where upload succeeds/fails

## Testing Steps

### 1. Open Developer Console
- Press **F12** to open browser DevTools
- Go to **Console** tab
- Leave it open while testing

### 2. Test Upload
1. Go to **Patient Dashboard**
2. Click **My Consultations**
3. Find a consultation card
4. Click **Upload PDF Report** button
5. Select a PDF file

### 3. Check Console Output

You should see logs like:
```
File selected: myfile.pdf
Starting upload... {consultationId: "abc123", fileName: "myfile.pdf", fileSize: 12345}
Upload path: consultations/abc123/reports/1706822400000_myfile.pdf
Storage ref created consultations/abc123/reports/...
Uploading file to Firebase Storage...
File uploaded successfully {...}
Getting download URL...
Download URL: https://firebasestorage.googleapis.com/...
Updating consultation document...
Consultation document updated successfully
```

### If Upload Fails

You'll see one of these error messages:

| Error | Fix |
|-------|-----|
| `Please upload a PDF file only` | Select a PDF (not Word, Image, etc.) |
| `File size must be less than 10MB` | Use smaller PDF |
| `Permission denied. Check Firebase Storage rules.` | **Update Storage Rules** (see below) |
| `Permission denied: Check your Firestore rules.` | **Update Firestore Rules** (see below) |
| `Upload failed: ...` | Check console for exact error code |

## Firebase Rule Setup

### Storage Rules (REQUIRED)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `x-aid-bdcbc`
3. Go to **Storage** → **Rules**
4. Replace content with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow authenticated users to read all files
    match /{allPaths=**} {
      allow read: if request.auth != null;
    }
    
    // Allow authenticated users to upload to consultations
    match /consultations/{consultationId}/reports/{filename} {
      allow write: if request.auth != null;
    }
  }
}
```

5. Click **Publish**

### Firestore Rules (May also need updating)

1. Go to **Firestore Database** → **Rules**
2. Make sure this rule exists:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to update their consultations
    match /consultations/{consultationId} {
      allow read, write: if request.auth.uid == resource.data.patientId 
                         || request.auth.uid == resource.data.doctorId;
      allow create: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

## What Should Happen

✅ Button shows "Uploading..." while file transfers  
✅ Success toast appears: "Report uploaded and shared with doctor!"  
✅ File appears in Files list on consultation card  
✅ Doctor can see and download the file from their Dashboard  

## Still Not Working?

Try these:

1. **Hard refresh** browser (Ctrl+F5 or Cmd+Shift+R)
2. **Clear cache**: DevTools → Application → Clear storage
3. **Check file size**: Make sure PDF is under 10MB
4. **Check file type**: Must be `.pdf` extension
5. **Verify Firebase**: Visit [Firebase Console](https://console.firebase.google.com/) and confirm your project is active
6. **Check internet**: Make sure you have stable connection
7. **Try different PDF**: Test with a simple PDF, not a scanned document

## Advanced: Checking Firebase Rules

In browser console:
```javascript
// Test if you can write to Firestore
const { getFirestore, doc, updateDoc, serverTimestamp, arrayUnion } = await import('https://www.gstatic.com/firebasejs/10.0.0/firestore.js');
const db = getFirestore();
await updateDoc(doc(db, 'consultations', 'test123'), {
  files: arrayUnion({ name: 'test', uploadedAt: serverTimestamp() })
});
```

If this fails with permission error, your Firestore rules need updating.
