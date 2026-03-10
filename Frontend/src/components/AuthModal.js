import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import LoginForm from './LoginForm';
import SignUpForm from './SignUpForm';

const AuthModal = ({ isOpen, onClose, onLogin, onSignUp, forceAuth = false }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);

  const handleLogin = (userData) => {
    onLogin(userData);
    onClose();
  };

  const handleSignUp = (userData) => {
    onSignUp(userData);
    onClose();
  };

  const switchToSignUp = () => {
    setIsLoginMode(false);
  };

  const switchToLogin = () => {
    setIsLoginMode(true);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={forceAuth ? undefined : onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button (hidden when forceAuth) */}
          {!forceAuth && (
            <button
              onClick={onClose}
              className="absolute -top-4 -right-4 z-10 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-slate-50 transition-colors"
            >
              <X className="w-4 h-4 text-slate-600" />
            </button>
          )}

          {/* Auth Form */}
          <AnimatePresence mode="wait">
            {isLoginMode ? (
              <LoginForm
                key="login"
                onLogin={handleLogin}
                onSwitchToSignUp={switchToSignUp}
                onClose={forceAuth ? undefined : onClose}
              />
            ) : (
              <SignUpForm
                key="signup"
                onSignUp={handleSignUp}
                onSwitchToLogin={switchToLogin}
                onClose={forceAuth ? undefined : onClose}
              />
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AuthModal;
