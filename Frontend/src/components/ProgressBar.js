import React from 'react';
import { motion } from 'framer-motion';

const ProgressBar = ({ progress, label, status = 'uploading' }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'uploading':
        return 'bg-primary-600';
      case 'processing':
        return 'bg-medical-600';
      case 'completed':
        return 'bg-green-600';
      case 'error':
        return 'bg-red-600';
      default:
        return 'bg-primary-600';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'uploading':
        return '📤';
      case 'processing':
        return '⚙️';
      case 'completed':
        return '✅';
      case 'error':
        return '❌';
      default:
        return '📤';
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-lg">{getStatusIcon()}</span>
          <span className="font-medium text-slate-700">{label}</span>
        </div>
        <span className="text-sm font-medium text-slate-600">
          {Math.round(progress)}%
        </span>
      </div>
      
      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
        <motion.div
          className={`h-full ${getStatusColor()} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
