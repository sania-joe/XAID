import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Brain, Heart, Shield } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="max-w-2xl mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="medical-card"
      >
        <div className="mb-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-primary-500 to-medical-500 rounded-full flex items-center justify-center"
          >
            <Heart className="w-10 h-10 text-white" />
          </motion.div>
          
          <h2 className="text-2xl font-bold mb-4">Analyzing Medical Data</h2>
          <p className="text-slate-600 mb-8">
            Our AI models are processing your chest X-ray and breathing audio for comprehensive lung disease detection.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 }}
              className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center"
            >
              <Activity className="w-4 h-4" />
            </motion.div>
            <div className="flex-1 text-left">
              <p className="font-medium">Processing X-ray image</p>
              <p className="text-sm text-slate-500">Extracting features and analyzing lung regions</p>
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="text-primary-600"
            >
              ✓
            </motion.div>
          </div>

          <div className="flex items-center space-x-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.5 }}
              className="w-8 h-8 bg-medical-500 text-white rounded-full flex items-center justify-center"
            >
              <Brain className="w-4 h-4" />
            </motion.div>
            <div className="flex-1 text-left">
              <p className="font-medium">AI model analysis</p>
              <p className="text-sm text-slate-500">Running deep learning algorithms for disease detection</p>
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              className="text-medical-600"
            >
              ✓
            </motion.div>
          </div>

          <div className="flex items-center space-x-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 2.5 }}
              className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center"
            >
              <Shield className="w-4 h-4" />
            </motion.div>
            <div className="flex-1 text-left">
              <p className="font-medium">Generating explainable results</p>
              <p className="text-sm text-slate-500">Creating heatmaps and confidence scores</p>
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3 }}
              className="text-purple-600"
            >
              ✓
            </motion.div>
          </div>
        </div>

        {/* Animated Dots */}
        <div className="flex justify-center space-x-2 mt-8">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2
              }}
              className="w-3 h-3 bg-primary-500 rounded-full"
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default LoadingSpinner; 