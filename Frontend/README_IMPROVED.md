# X-AID Frontend

Advanced AI-powered lung disease detection system with real-time doctor-patient consultation platform.

## 📋 Features

- **User Authentication**: Firebase Auth with role-based access (Patient/Doctor)
- **AI-Powered Analysis**: InceptionV3-based chest X-ray and breathing sound analysis
- **Doctor-Patient Portal**: Real-time consultation management with file sharing
- **File Sharing**: Secure PDF report uploads to doctors
- **Real-time Status**: Doctor availability indicators with last login tracking
- **Responsive Design**: Mobile-first UI with Tailwind CSS and Framer Motion animations

## 🛠️ Tech Stack

- **Framework**: React 18
- **Styling**: Tailwind CSS + PostCSS
- **State Management**: React Context API
- **Backend Integration**: Firebase (Auth, Firestore, Storage)
- **HTTP Client**: Axios
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Charts**: Chart.js + react-chartjs-2
- **Media**: React Webcam, React Dropzone

## 📁 Project Structure

```
src/
├── components/          # Reusable React components
│   ├── DoctorDashboard.js
│   ├── PatientDashboard.js
│   ├── AuthModal.js
│   ├── Header.js
│   └── ...
├── contexts/           # React Context providers
│   └── AuthContext.js
├── services/           # API services
│   ├── api.js         # Axios configuration
│   └── apiService.js  # API endpoint wrappers
├── utils/             # Utility functions and helpers
│   ├── constants.js   # App-wide constants
│   ├── hooks.js       # Custom React hooks
│   ├── storage.js     # Firebase Storage service
│   ├── firestore.js   # Firestore database service
│   └── helpers.js     # Common helper functions
├── firebase.js        # Firebase initialization
├── App.js            # Root component
└── index.js          # Entry point
```

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn
- Firebase project with Auth, Firestore, and Storage enabled
- Backend API running on `http://localhost:8000`

### Installation

1. **Install dependencies**:
   ```bash
   cd Frontend
   npm install
   ```

2. **Set up environment variables**:
   Create a `.env` file in the `Frontend` directory:
   ```env
   REACT_APP_FIREBASE_API_KEY=your_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   REACT_APP_API_URL=http://localhost:8000/api
   ```

3. **Start development server**:
   ```bash
   npm start
   ```
   Application will open at `http://localhost:3000`

## 📦 Key Services & Utilities

### Custom Hooks (`utils/hooks.js`)

- **`useFileValidation()`** - Validate file uploads
- **`useUploadState()`** - Manage upload state and progress
- **`useModalState()`** - Control modal visibility and data
- **`useFormValidation()`** - Form validation and state management

### Firebase Services

**Storage (`utils/storage.js`)**:
- `uploadFile()` - Upload with progress tracking
- `deleteFile()` - Delete stored files
- `buildConsultationFilePath()` - Generate storage paths

**Firestore (`utils/firestore.js`)**:
- `getPatientConsultations()` - Fetch patient's consultations
- `getDoctorConsultations()` - Fetch doctor's consultations
- `getDoctors()` - Fetch all doctors with activity status
- `addFileToConsultation()` - Add file metadata to consultation
- `updateConsultationNotes()` - Update doctor notes

### Helpers (`utils/helpers.js`)

- `formatDate()` - Format Firestore timestamps
- `getErrorMessage()` - Convert Firebase error codes to user messages
- `validateEmail()`, `validatePassword()` - Input validation
- `isUserOnline()` - Check if user is active

### Constants (`utils/constants.js`)

- `API_CONFIG`, `FIREBASE_CONFIG` - Configuration
- `UPLOAD_CONFIG` - File upload limits
- `ERROR_MESSAGES`, `SUCCESS_MESSAGES` - UI messages
- `USER_ROLES`, `CONSULTATION_STATUS` - Enum values

## 🔐 Firebase Setup

### Storage Rules (Required for file uploads)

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

### Storage CORS Configuration

Set CORS headers on your GCS bucket (via gsutil or GCP Console):

```json
[
  {
    "origin": ["http://localhost:3000", "https://yourdomain.com"],
    "method": ["GET", "HEAD", "PUT", "POST", "DELETE", "OPTIONS"],
    "responseHeader": ["Content-Type", "x-goog-resumable-range", "x-goog-resumable", "Authorization"],
    "maxAgeSeconds": 3600
  }
]
```

### Firestore Rules (Sample - Adjust for production)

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

## 📝 Available Scripts

```bash
# Development
npm start          # Start dev server on http://localhost:3000

# Production
npm run build      # Create optimized build
npm run test       # Run tests
npm run eject      # Expose Webpack config (not reversible)
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS errors on upload | Check Storage CORS config and Firestore rules |
| "Permission denied" on file operations | Verify Firebase rules allow authenticated writes |
| Files not appearing in doctor dashboard | Check Firestore `consultations` document has `files` array |
| Login issues | Verify Firebase project ID matches `firebase.js` config |

## 🔄 Component Communication

```
App.js (Auth provider)
  └── Header (Navigation + Logout)
      ├── PatientDashboard
      │   ├── Consultations
      │   ├── Doctors List
      │   └── File Upload
      └── DoctorDashboard
          ├── Patient List
          ├── Consultations
          └── File Viewer
```

## 📚 API Integration

Backend endpoints are configured in `src/services/api.js`:

```javascript
export const endpoints = {
  analyze: '/analyze',
  analyzeXray: '/analyze/xray',
  analyzeAudio: '/analyze/audio',
  uploadXray: '/upload/xray',
  uploadAudio: '/upload/audio',
  getResults: '/results',
  health: '/health',
};
```

## 🚢 Deployment

### Build for production:

```bash
npm run build
```

Output files in `build/` ready for deployment to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Firebase Hosting
- Any static host

### Environment variables for production:

```env
REACT_APP_FIREBASE_API_KEY=prod_key
REACT_APP_FIREBASE_PROJECT_ID=prod_project
REACT_APP_API_URL=https://api.yourdomain.com
```

## 📖 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)

## 📄 License

MIT License - See LICENSE file for details

## 👥 Support

For issues and questions, please create a GitHub issue or contact the development team.
