# X-AID Quick Reference Guide

Fast lookup for common tasks and file locations.

## 📂 Where to Find Things

### Frontend Code (`Frontend/src/`)

| Task | File | Key Function |
|------|------|--------------|
| User authentication setup | `firebase.js` | Firebase app init |
| Auth state management | `contexts/AuthContext.js` | `useAuth()` hook |
| Patient dashboard UI | `components/PatientDashboard.js` | Patient interface |
| Doctor dashboard UI | `components/DoctorDashboard.js` | Doctor interface |
| File upload logic | `components/PatientDashboard.js` | `handleUploadReport()` |
| Upload utilities | `utils/storage.js` | `uploadFile()` |
| Database operations | `utils/firestore.js` | `addFileToConsultation()` |
| Form validation | `utils/hooks.js` | `useFileValidation()` |
| Helper functions | `utils/helpers.js` | `formatDate()`, `getErrorMessage()` |
| Constants & config | `utils/constants.js` | `UPLOAD_CONFIG`, `ERROR_MESSAGES` |

### Backend Code (`backend/`)

| Task | File | Key Function |
|------|------|--------------|
| Main application | `app.py` | Flask routes |
| Firebase operations | `firebase_service.py` | `verify_firebase_token()` |
| Error handling | `utils.py` | `@handle_errors`, `APIError` |
| Security decorators | `utils.py` | `@require_token` |
| Configuration | `config.py` | Environment settings |
| File validation | `utils.py` | `allowed_file()`, `save_upload_file()` |

## 🔧 Common Tasks

### Add a New API Endpoint

1. **Backend** (`backend/app.py`):
   ```python
   @app.route('/api/new-endpoint', methods=['POST'])
   @handle_errors
   @require_token  # if auth needed
   def new_endpoint(user_id, user_email):
       try:
           # Your logic here
           return success_response({'data': result})
       except Exception as e:
           return error_response('ERROR_CODE', str(e))
   ```

2. **Frontend** (`Frontend/src/services/api.js`):
   ```javascript
   export const newFunction = async (params) => {
       try {
           const response = await api.post('/new-endpoint', params);
           return response.data;
       } catch (error) {
           throw error;
       }
   };
   ```

### Add a Custom Hook

Create in `Frontend/src/utils/hooks.js`:

```javascript
export const useMyHook = () => {
  const [state, setState] = useState(null);
  
  const action = useCallback(() => {
    // Logic here
  }, []);
  
  return { state, action };
};
```

Use in component:
```javascript
const { state, action } = useMyHook();
```

### Update Firebase Rules

1. **Storage Rules** (`firebase.google.com` → Storage → Rules):
   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /consultations/{docId}/reports/{filename} {
         allow read, write: if request.auth != null &&
           request.auth.uid == get(/databases/(default)/documents/consultations/{docId}).data.patientId;
       }
     }
   }
   ```

2. **Firestore Rules** (`firebase.google.com` → Firestore → Rules):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /consultations/{docId} {
         allow read: if request.auth != null;
         allow update: if request.auth != null && 
           (request.auth.uid == resource.data.patientId || 
            request.auth.uid == resource.data.doctorId);
       }
     }
   }
   ```

### Deploy Frontend

```bash
cd Frontend

# Build for production
npm run build

# Deploy to Vercel (if connected)
vercel --prod

# Or deploy to Netlify
netlify deploy --prod --dir=build
```

### Deploy Backend

```bash
cd backend

# Deploy to Google Cloud Run (if gcloud installed)
gcloud run deploy x-aid-backend --source .

# Or to Heroku (if heroku-cli installed)
heroku create x-aid-backend
git push heroku main
```

## 🔑 Key Constants

Located in `Frontend/src/utils/constants.js`:

```javascript
// File upload limits
UPLOAD_CONFIG.MAX_FILE_SIZE    // 10MB
UPLOAD_CONFIG.ALLOWED_TYPES    // ['application/pdf']

// Firestore collections
FIRESTORE_COLLECTIONS.CONSULTATIONS   // 'consultations'
FIRESTORE_COLLECTIONS.ALL_USERS       // 'allUsers'

// Consultation status
CONSULTATION_STATUS.PENDING    // 'pending'
CONSULTATION_STATUS.ACTIVE     // 'active'
CONSULTATION_STATUS.COMPLETED  // 'completed'

// User roles
USER_ROLES.PATIENT   // 'user'
USER_ROLES.DOCTOR    // 'doctor'
```

## 🚨 Error Codes

### Firebase Errors

| Code | Meaning | Solution |
|------|---------|----------|
| `storage/unauthorized` | Upload permission denied | Check Storage rules |
| `storage/retry-limit-exceeded` | Network timeout | Retry upload |
| `permission-denied` | Firestore write rejected | Check Firestore rules |
| `auth/invalid-api-key` | Invalid Firebase config | Check firebase.js |

### API Errors

| Code | Status | Cause |
|------|--------|-------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `AUTHENTICATION_ERROR` | 401 | Missing/invalid token |
| `AUTHORIZATION_ERROR` | 403 | No permission |
| `NOT_FOUND` | 404 | Resource doesn't exist |
| `INTERNAL_ERROR` | 500 | Server error |

## 💡 Tips & Tricks

### Debug Upload Issues

1. **Browser Console**: Open DevTools → Console
2. Look for: "Starting resumable upload...", "Upload progress...", "Download URL..."
3. If errors: "Upload failed (storage error)" with error code
4. Check Firebase rules and CORS config

### Debug API Calls

1. **Network Tab**: DevTools → Network
2. Filter by "api" or "fetch/xhr"
3. Check: Status code, request headers, response body
4. Look for: Authorization token in headers

### Debug Database Issues

1. **Firebase Console**: Firestore → Collections
2. Check if documents have correct structure
3. Verify `files` array exists in `consultations`
4. Check timestamp format (should be Timestamp type)

### Performance Optimization

- Use React DevTools Profiler for render issues
- Check Network tab for large downloads
- Use `useCallback()` to memoize functions
- Lazy load components with `React.lazy()`

## 📞 Getting Help

### Check Docs First
- **Frontend setup**: `Frontend/README_IMPROVED.md`
- **Backend setup**: `backend/README_IMPROVED.md`
- **Firebase config**: `CORS_AND_RULES_FIX.md`
- **Security**: `CREDENTIALS_MANAGEMENT.md`
- **Full overview**: `README_SYSTEMATIC.md`

### Check Error Messages
- Console errors (DevTools)
- API response messages
- Firebase error codes
- Server logs (`python app.py` output)

### Troubleshooting Flow

```
Issue occurs
    ↓
Check browser console for errors
    ↓
Check Network tab for failing requests
    ↓
Check server logs (backend terminal)
    ↓
Check Firebase Console (rules, data, storage)
    ↓
Check documentation for the feature
    ↓
Create GitHub issue with full error details
```

## 🎯 Development Checklist

Before committing code:
- [ ] Code follows project structure
- [ ] Error handling added (try/catch or @handle_errors)
- [ ] Console logs removed/cleaned
- [ ] Firebase rules allow the operation
- [ ] Tests pass (if applicable)
- [ ] No credentials in code
- [ ] Environment variables used

Before deploying to production:
- [ ] `DEBUG = False` in backend
- [ ] CORS origins set to production domain
- [ ] Firestore rules are restrictive (not dev rules)
- [ ] Storage CORS updated for production domain
- [ ] Environment variables set on hosting platform
- [ ] Secret key is strong and unique
- [ ] Tested on staging environment first

## 📚 File Organization Summary

```
Frontend/
  ├── src/utils/          ← Custom hooks, services, helpers
  ├── src/components/     ← UI components
  ├── src/contexts/       ← React Context (auth)
  ├── src/services/       ← API integration
  └── src/firebase.js     ← Firebase config

backend/
  ├── app.py             ← Main routes
  ├── firebase_service.py ← Firebase Admin SDK
  ├── utils.py           ← Decorators, errors, helpers
  ├── config.py          ← Configuration
  └── requirements.txt   ← Python packages
```

---

**Need more info?** See the main README files in each directory!
