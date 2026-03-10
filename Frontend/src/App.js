import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import DoctorDashboard from './components/DoctorDashboard';
import PatientDashboard from './components/PatientDashboard';
import FeaturesSection from './components/FeaturesSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import TermsAndConditions from './components/TermsAndConditions';
import AuthModal from './components/AuthModal';
import { Heart, Activity, Shield, Brain } from 'lucide-react';

function AppContent() {
  const { user, showAuthModal, login, signUp, closeAuthModal, openAuthModal, logout } = useAuth();
  const [currentSection, setCurrentSection] = useState('home');
  const sectionRefs = {
    home: useRef(null),
    features: useRef(null),
    about: useRef(null),
    contact: useRef(null),
    terms: useRef(null),
  };

  const handleNavigate = (sectionId) => {
    setCurrentSection(sectionId);
    // Scroll after the section mounts
    setTimeout(() => {
      const target = sectionRefs[sectionId]?.current;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  // When a user logs in, default to dashboard view.
  React.useEffect(() => {
    if (user && user.isAuthenticated) {
      setCurrentSection('dashboard');
    } else {
      setCurrentSection('home');
    }
  }, [user?.isAuthenticated]);

  const features = [
    {
      icon: <Heart className="w-8 h-8 text-primary-600" />,
      title: "Chest X-Ray Analysis",
      description: "Advanced AI models analyze chest X-rays for lung disease detection with high accuracy."
    },
    {
      icon: <Activity className="w-8 h-8 text-medical-600" />,
      title: "Breathing Audio Analysis",
      description: "Optional breathing audio recording analysis for comprehensive respiratory assessment."
    },
    {
      icon: <Brain className="w-8 h-8 text-purple-600" />,
      title: "Explainable AI",
      description: "Grad-CAM heatmaps and audio visualizations show exactly what the AI focuses on."
    },
    {
      icon: <Shield className="w-8 h-8 text-green-600" />,
      title: "Clinical Decision Support",
      description: "Detailed reports with confidence scores to aid healthcare professionals."
    }
  ];

  const isAuthed = !!(user && user.isAuthenticated);
  const userRole = (user?.role || '').toLowerCase().trim();

  const navigationItems = [
    { id: 'home', label: 'Home' },
    { id: 'features', label: 'Features' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Toaster position="top-right" />
      <Header onNavigate={handleNavigate} showDashboard={isAuthed} onLogout={isAuthed ? logout : null} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Dashboard (only when authenticated) */}
        {isAuthed && currentSection === 'dashboard' && (
          userRole === 'doctor' ? (
            <DoctorDashboard user={user} />
          ) : (
            <PatientDashboard user={user} />
          )
        )}

        {/* Navigation */}
        {!isAuthed && (
          <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
          >
            <div className="flex space-x-2 bg-white/80 backdrop-blur-md rounded-xl p-2 shadow-lg">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
                    currentSection === item.id
                      ? 'bg-primary-600 text-white shadow-md'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              
              {/* Login Button */}
              {!user && (
                <button
                  onClick={openAuthModal}
                  className="px-4 py-2 rounded-lg transition-all duration-200 font-medium text-slate-600 hover:bg-slate-100 ml-2 border-l border-slate-200 pl-6"
                >
                  Login
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Content Sections */}
        <AnimatePresence mode="wait">
          {currentSection === 'home' && (
            <motion.div
              ref={sectionRefs.home}
              id="home"
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Hero Section */}
              <motion.section 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-16"
              >
                <h1 className="text-5xl md:text-6xl font-bold mb-6 gradient-text">
                  X-AID
                </h1>
                <p className="text-xl md:text-2xl text-slate-600 mb-8 max-w-3xl mx-auto text-balance">
                  Advanced AI-powered lung disease detection using chest X-rays and breathing audio analysis
                </p>
                
                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
                  {features.map((feature, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="medical-card text-center"
                    >
                      <div className="flex justify-center mb-4">
                        {feature.icon}
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                      <p className="text-slate-600 text-sm">{feature.description}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.section>

              {/* Quick Actions */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center mb-16"
              >
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => setCurrentSection('upload')}
                    className="btn-primary text-lg px-8 py-4"
                  >
                    Start New Analysis
                  </button>
                  <button
                    onClick={() => setCurrentSection('history')}
                    className="btn-secondary text-lg px-8 py-4"
                  >
                    View History
                  </button>
                </div>
              </motion.section>
            </motion.div>
          )}

          {currentSection === 'features' && (
            <motion.div
              ref={sectionRefs.features}
              id="features"
              key="features"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <FeaturesSection onNavigate={setCurrentSection} />
            </motion.div>
          )}

          {currentSection === 'about' && (
            <motion.div
              ref={sectionRefs.about}
              id="about"
              key="about"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <AboutSection />
            </motion.div>
          )}

          {currentSection === 'contact' && (
            <motion.div
              ref={sectionRefs.contact}
              id="contact"
              key="contact"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ContactSection />
            </motion.div>
          )}

          {currentSection === 'terms' && (
            <motion.div
              ref={sectionRefs.terms}
              id="terms"
              key="terms"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <TermsAndConditions />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-white/20 py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-600">
            © 2024 X-AID. Advanced AI-powered medical diagnostics.
          </p>
          <p className="text-sm text-slate-500 mt-2">
            This tool is designed to assist healthcare professionals and should not replace clinical judgment.
          </p>
          <div className="mt-4">
            <button
              onClick={() => handleNavigate('terms')}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium underline"
            >
              Terms and Conditions
            </button>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={closeAuthModal}
        onLogin={login}
        onSignUp={signUp}
        forceAuth={!user}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App; 