import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import { login } from '../auth';
import { db } from '../firebase';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { apiService } from '../services/apiService';

const LoginForm = ({ onLogin, onSwitchToSignUp, onClose }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'user',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Basic validation
      if (!formData.email || !formData.password) {
        toast.error('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      if (!formData.email.includes('@')) {
        toast.error('Please enter a valid email address');
        setIsLoading(false);
        return;
      }

      if (!formData.role) {
        toast.error('Please select a role (User or Doctor)');
        setIsLoading(false);
        return;
      }

      // Step 1: Authenticate with Firebase
      const firebaseUser = await login(formData.email, formData.password);
      
      // Step 2: Get user data from Firestore
      const collectionName = formData.role === 'doctor' ? 'doctors' : 'users';
      const userDocRef = doc(db, collectionName, firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        // Try allUsers collection as fallback
        const allUsersRef = doc(db, 'allUsers', firebaseUser.uid);
        const allUsersDoc = await getDoc(allUsersRef);
        
        if (!allUsersDoc.exists()) {
          toast.error('User record not found. Please contact support.');
          setIsLoading(false);
          return;
        }
        
        const userData = allUsersDoc.data();
        
        // Verify role matches
        if (userData.role !== formData.role) {
          toast.error(`This account is registered as a ${userData.role}, not a ${formData.role}.`);
          setIsLoading(false);
          return;
        }
        
        // Record login in backend credentials
        try {
          if (userData.role === 'doctor') {
            await apiService.recordDoctorLogin();
            // Also record last login in Firestore for doctor listing
            await setDoc(
              doc(db, 'allUsers', firebaseUser.uid),
              { lastLoginAt: serverTimestamp(), role: 'doctor' },
              { merge: true }
            );
          } else {
            await apiService.recordUserLogin();
          }
        } catch (credError) {
          // Log but don't fail login if credential recording fails
          console.warn('Failed to record login in backend:', credError);
        }
        
        toast.success('Login successful!');
        onLogin({ 
          uid: firebaseUser.uid,
          id: firebaseUser.uid,
          email: firebaseUser.email,
          name: userData.name || firebaseUser.displayName || formData.email.split('@')[0],
          role: userData.role,
          isAuthenticated: true 
        });
        return;
      }
      
      const userData = userDoc.data();
      
      // Verify role matches
      if (userData.role !== formData.role) {
        toast.error(`This account is registered as a ${userData.role}, not a ${formData.role}.`);
        setIsLoading(false);
        return;
      }
      
      // Record login in backend credentials
      try {
        if (userData.role === 'doctor') {
          await apiService.recordDoctorLogin();
          // Also record last login in Firestore for doctor listing
          await setDoc(
            doc(db, 'allUsers', firebaseUser.uid),
            { lastLoginAt: serverTimestamp(), role: 'doctor' },
            { merge: true }
          );
        } else {
          await apiService.recordUserLogin();
        }
      } catch (credError) {
        // Log but don't fail login if credential recording fails
        console.warn('Failed to record login in backend:', credError);
      }
      
      toast.success('Login successful!');
      onLogin({ 
        uid: firebaseUser.uid,
        id: firebaseUser.uid,
        email: firebaseUser.email,
        name: userData.name || firebaseUser.displayName || formData.email.split('@')[0],
        role: userData.role,
        isAuthenticated: true 
      });
    } catch (error) {
      let errorMessage = 'Login failed. Please try again.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="w-full max-w-md mx-auto"
    >
      <div className="glass-effect rounded-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-primary-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h2>
          <p className="text-slate-600">Sign in to your X-AID account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Login as</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'user' })}
                className={`px-4 py-2 rounded-lg border ${formData.role === 'user' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-700 border-slate-300'}`}
              >
                User
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'doctor' })}
                className={`px-4 py-2 rounded-lg border ${formData.role === 'doctor' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-700 border-slate-300'}`}
              >
                Doctor
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 pr-12 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
              />
              <span className="ml-2 text-sm text-slate-600">Remember me</span>
            </label>
            <button
              type="button"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary flex items-center justify-center py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-5 h-5 mr-2" />
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-600">
            Don't have an account?{' '}
            <button
              onClick={onSwitchToSignUp}
              className="text-primary-600 hover:text-primary-700 font-medium transition-colors"
            >
              Sign up here
            </button>
          </p>
        </div>

        {/* Guest access disabled */}
      </div>
    </motion.div>
  );
};

export default LoginForm;
