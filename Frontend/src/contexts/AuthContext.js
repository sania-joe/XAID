import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const normalizeRole = (role) => (role || '').toString().toLowerCase().trim();
  const isValidRole = (role) => role === 'doctor' || role === 'user';

  useEffect(() => {
    // Listen to Firebase auth state changes and sync with Firestore
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Preserve role from localStorage (best-effort)
          const storedUser = localStorage.getItem('user');
          let preservedRole = null;
          if (storedUser) {
            try {
              const parsed = JSON.parse(storedUser);
              const r = normalizeRole(parsed?.role);
              if (isValidRole(r)) preservedRole = r;
            } catch (e) {
              // ignore
            }
          }

          // Authoritative role detection:
          // - if `doctors/{uid}` exists => doctor
          // - else if `users/{uid}` exists => user
          // - else fallback to `allUsers.role` / preservedRole / 'user'
          const doctorsRef = doc(db, 'doctors', firebaseUser.uid);
          const usersRef = doc(db, 'users', firebaseUser.uid);
          const allUsersRef = doc(db, 'allUsers', firebaseUser.uid);

          const [doctorsDoc, usersDoc, allUsersDoc] = await Promise.all([
            getDoc(doctorsRef),
            getDoc(usersRef),
            getDoc(allUsersRef),
          ]);

          const doctorData = doctorsDoc.exists() ? doctorsDoc.data() : null;
          const userData = usersDoc.exists() ? usersDoc.data() : null;
          const allUsersData = allUsersDoc.exists() ? allUsersDoc.data() : null;

          let resolvedRole = null;
          if (doctorsDoc.exists()) resolvedRole = 'doctor';
          else if (usersDoc.exists()) resolvedRole = 'user';
          else {
            const r = normalizeRole(allUsersData?.role);
            resolvedRole = isValidRole(r) ? r : (preservedRole || 'user');
          }

          const resolvedName =
            (resolvedRole === 'doctor' ? doctorData?.name : userData?.name) ||
            allUsersData?.name ||
            firebaseUser.displayName ||
            firebaseUser.email?.split('@')[0] ||
            'User';

          const userInfo = {
            uid: firebaseUser.uid,
            id: firebaseUser.uid,
            email: firebaseUser.email,
            name: resolvedName,
            role: resolvedRole,
            isAuthenticated: true,
          };

          setUser(userInfo);
          localStorage.setItem('user', JSON.stringify(userInfo));
          setShowAuthModal(false);
        } catch (error) {
          console.error('Error fetching user data from Firestore:', error);
          // Fallback: check localStorage for role
          const storedUser = localStorage.getItem('user');
          let fallbackRole = 'user';
          if (storedUser) {
            try {
              const parsed = JSON.parse(storedUser);
              const r = normalizeRole(parsed?.role);
              if (isValidRole(r)) fallbackRole = r;
            } catch (e) {
              // Ignore parse errors
            }
          }
          
          const userInfo = {
            uid: firebaseUser.uid,
            id: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            role: fallbackRole,
            isAuthenticated: true
          };
          setUser(userInfo);
          localStorage.setItem('user', JSON.stringify(userInfo));
          setShowAuthModal(false);
        }
      } else {
        // User is signed out
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('authToken');
        setShowAuthModal(true);
      }
      setIsLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuthModal(false);
  };

  const signUp = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuthModal(false);
  };

  const logout = async () => {
    try {
      // Sign out from Firebase
      await signOut(auth);
      
      // Clear local state
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('authToken');
      setShowAuthModal(true);
    } catch (error) {
      console.error('Error signing out:', error);
      // Still clear local state even if logout fails
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('authToken');
      setShowAuthModal(true);
    }
  };

  const openAuthModal = () => {
    setShowAuthModal(true);
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
  };

  const value = {
    user,
    isLoading,
    showAuthModal,
    login,
    signUp,
    logout,
    openAuthModal,
    closeAuthModal,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
