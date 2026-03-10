import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import UploadSection from './UploadSection';
import ResultsSection from './ResultsSection';
import LoadingSpinner from './LoadingSpinner';
import { apiService } from '../services/apiService';
import toast from 'react-hot-toast';

const AnalysisSection = ({ onAnalysisComplete }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState({
    xray: null,
    audio: null
  });

const handleAnalysis = async (files) => {
    setIsAnalyzing(true);
    setUploadedFiles(files);
    
    try {
      // Call the backend API for analysis
      const analysisResults = await apiService.analyzeMedicalData(
        files.xray.file,
        files.audio ? files.audio.file : null
      );
      
      // LOG THE DATA: Check your F12 Console to see the Grad-CAM URL and predictions!
      console.log("🔥 BACKEND RESPONSE:", analysisResults);

      setResults(analysisResults);
      toast.success('Analysis completed successfully!');
      
      // 🛑 TEMPORARILY DISABLED: This was likely causing the component to hide/unmount!
      // if (onAnalysisComplete) {
      //   onAnalysisComplete();
      // }

    } catch (error) {
      console.error('Analysis failed:', error);
      toast.error(`Analysis failed: ${error.message || 'Please ensure the backend server is running on port 8000.'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setUploadedFiles({ xray: null, audio: null });
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="medical-card"
      >
        <h2 className="text-2xl font-bold mb-4">Medical Analysis</h2>
        <p className="text-slate-600 mb-6">
          Upload your X-ray image and optional lung audio for AI-powered analysis.
          This feature is available to both doctors and patients.
        </p>

        {!results && (
          <UploadSection onAnalysis={handleAnalysis} />
        )}

        {/* Loading State */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="mt-8"
            >
              <LoadingSpinner />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <AnimatePresence>
          {results && !isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Analysis Results</h3>
                <button
                  onClick={handleReset}
                  className="btn-secondary text-sm"
                >
                  New Analysis
                </button>
              </div>
              <ResultsSection results={results} uploadedFiles={uploadedFiles} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default AnalysisSection;
