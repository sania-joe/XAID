# Authentication System

This document describes the authentication system implemented in the X-AID frontend application.

## Features

### 🔐 Authentication Modal
- **Auto-display**: The authentication modal appears automatically when the webpage loads
- **Dual Mode**: Supports both login and sign-up forms
- **Smooth Transitions**: Animated transitions between login and sign-up modes
- **Guest Access**: Users can continue as guests without authentication

### 📝 Login Form
- **Email/Password**: Standard email and password authentication
- **Password Visibility**: Toggle password visibility with eye icon
- **Remember Me**: Optional "Remember me" checkbox
- **Forgot Password**: Placeholder for password recovery (not implemented)
- **Form Validation**: Client-side validation for required fields and email format

### ✨ Sign Up Form
- **Complete Registration**: Name, email, password, and confirm password fields
- **Password Confirmation**: Ensures passwords match
- **Terms Agreement**: Required checkbox for terms and conditions
- **Password Requirements**: Minimum 6 character password requirement
- **Form Validation**: Comprehensive validation for all fields

### 🎨 User Interface
- **Modern Design**: Glass-morphism effects with backdrop blur
- **Responsive**: Mobile-friendly design that works on all screen sizes
- **Consistent Styling**: Matches the existing X-AID design system
- **Accessibility**: Proper labels, focus states, and keyboard navigation

### 🔄 State Management
- **Context API**: Centralized authentication state management
- **Local Storage**: Persistent user sessions across browser refreshes
- **Auto-login**: Automatically logs in users with valid stored sessions
- **Logout**: Complete session cleanup on logout

## Usage

### For Users
1. **First Visit**: Authentication modal appears automatically
2. **Sign Up**: Click "Sign up here" to create a new account
3. **Login**: Enter email and password to access your account
4. **Guest Mode**: Click "Continue as guest" to use the app without authentication
5. **Logout**: Click the logout button in the navigation to end your session

### For Developers
1. **Auth Context**: Use `useAuth()` hook to access authentication state
2. **User Data**: Access user information via `user` object
3. **Authentication Status**: Check `isAuthenticated` boolean
4. **Modal Control**: Use `openAuthModal()` and `closeAuthModal()` functions

## File Structure

```
src/
├── components/
│   ├── AuthModal.js          # Main authentication modal component
│   ├── LoginForm.js          # Login form component
│   └── SignUpForm.js         # Sign-up form component
├── contexts/
│   └── AuthContext.js        # Authentication context and provider
└── App.js                    # Updated with authentication integration
```

## Technical Details

### Dependencies
- **React Context API**: For state management
- **Framer Motion**: For animations and transitions
- **React Hot Toast**: For user feedback notifications
- **Lucide React**: For icons
- **Tailwind CSS**: For styling

### Security Notes
- **Client-side Only**: This is a frontend-only implementation
- **Mock Authentication**: Uses localStorage for demonstration purposes
- **Production Ready**: Easy to integrate with real backend authentication APIs
- **No Sensitive Data**: No actual passwords or sensitive data are stored

### Future Enhancements
- [ ] Backend API integration
- [ ] Password recovery functionality
- [ ] Social login (Google, Facebook, etc.)
- [ ] Two-factor authentication
- [ ] Session timeout management
- [ ] Role-based access control

## Integration

To integrate with a real backend:

1. Replace mock API calls in `LoginForm.js` and `SignUpForm.js`
2. Update the `AuthContext.js` to handle real authentication responses
3. Add proper error handling for network failures
4. Implement token refresh logic
5. Add proper security headers and CSRF protection

## Testing

The authentication system can be tested by:
1. Starting the development server (`npm start`)
2. Opening the application in a browser
3. Testing the sign-up flow with valid data
4. Testing the login flow with created credentials
5. Testing guest mode access
6. Testing logout functionality
7. Testing session persistence across page refreshes
