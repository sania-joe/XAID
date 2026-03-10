import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileImage, 
  FileAudio, 
  TrendingUp, 
  Download,
  Eye,
  Brain,
  Activity,
  Shield
} from 'lucide-react';

const ResultsSection = ({ results, uploadedFiles }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const getStatusColor = (prediction) => {
    if (!prediction) return 'status-normal';
    const p = prediction.toLowerCase();
    if (p.includes('normal') || p.includes('healthy')) return 'status-normal';
    if (p.includes('mild') || p.includes('moderate') || p.includes('wheezing') || p.includes('urti')) return 'status-warning';
    return 'status-danger'; 
  };

  const getConfidenceColor = (confidence) => {
    if (typeof confidence !== 'number') return 'text-medical-600';
    if (confidence >= 0.8) return 'text-medical-600';
    if (confidence >= 0.6) return 'text-warning-600';
    return 'text-danger-600';
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'xray', label: 'X-Ray Analysis', icon: FileImage },
    { id: 'audio', label: 'Audio Analysis', icon: FileAudio },
    { id: 'xai', label: 'XAI Visualizations', icon: Brain }
  ];

  if (!results || (!results.combined && !results.xray)) return null;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-4">Analysis Results</h2>
        <p className="text-slate-600">
          Comprehensive lung disease detection results with explainable AI insights
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap justify-center mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg mx-2 mb-2 transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-primary-600 text-white shadow-lg'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span className="font-medium">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <OverviewTab results={results} getStatusColor={getStatusColor} getConfidenceColor={getConfidenceColor} />
          )}
          {activeTab === 'xray' && (
            <XrayTab results={results} uploadedFiles={uploadedFiles} getStatusColor={getStatusColor} getConfidenceColor={getConfidenceColor} />
          )}
          {activeTab === 'audio' && (
            <AudioTab results={results} uploadedFiles={uploadedFiles} getStatusColor={getStatusColor} getConfidenceColor={getConfidenceColor} />
          )}
          {activeTab === 'xai' && (
            <XaiTab results={results} uploadedFiles={uploadedFiles} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ results, getStatusColor, getConfidenceColor }) => {
  return (
    <div className="space-y-8">
      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="medical-card"
      >
        <div className="flex items-center mb-6">
          <TrendingUp className="w-6 h-6 text-primary-600 mr-3" />
          <h3 className="text-xl font-semibold">Analysis Summary</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-primary-600 mb-2">
              {results?.combined?.prediction || results?.xray?.prediction || "Unknown"}
            </div>
            <div className={`text-sm px-3 py-1 rounded-full inline-block ${getStatusColor(results?.combined?.prediction || results?.xray?.prediction)}`}>
              Combined Result
            </div>
          </div>
          
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className={`text-2xl font-bold mb-2 ${getConfidenceColor(results?.combined?.confidence || results?.xray?.confidence)}`}>
              {(results?.combined?.confidence || results?.xray?.confidence) ? 
                ((results.combined?.confidence || results.xray.confidence) * 100).toFixed(1) + '%' : 'N/A'}
            </div>
            <div className="text-sm text-slate-600">Confidence Score</div>
          </div>
          
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-medical-600 mb-2">
              {results?.audio ? 'Dual' : 'Single'}
            </div>
            <div className="text-sm text-slate-600">Analysis Mode</div>
          </div>
        </div>
      </motion.div>

      {/* Detailed Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* X-ray Results */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="medical-card"
        >
          <div className="flex items-center mb-6">
            <FileImage className="w-6 h-6 text-primary-600 mr-3" />
            <h3 className="text-xl font-semibold">X-Ray Analysis</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium">Prediction:</span>
              <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(results?.xray?.prediction)}`}>
                {results?.xray?.prediction || "N/A"}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="font-medium">Confidence:</span>
              <span className={`font-semibold ${getConfidenceColor(results?.xray?.confidence)}`}>
                {results?.xray?.confidence ? (results.xray.confidence * 100).toFixed(1) + '%' : 'N/A'}
              </span>
            </div>
            
            <div className="mt-4">
              <h4 className="font-medium mb-3">Disease Probabilities:</h4>
              <div className="space-y-2">
                {results?.xray?.diseases?.map((disease, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm">{disease.name}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-primary-500 h-2 rounded-full"
                          style={{ width: `${disease.probability * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{(disease.probability * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Audio Results */}
        {results?.audio && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="medical-card"
          >
            <div className="flex items-center mb-6">
              <FileAudio className="w-6 h-6 text-medical-600 mr-3" />
              <h3 className="text-xl font-semibold">Audio Analysis</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Prediction:</span>
                <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(results.audio.prediction)}`}>
                  {results.audio.prediction}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Confidence:</span>
                <span className={`font-semibold ${getConfidenceColor(results.audio.confidence)}`}>
                  {(results.audio.confidence * 100).toFixed(1)}%
                </span>
              </div>
              
              <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600 block">
                  The audio model identified <strong className="text-slate-800">{results.audio.prediction}</strong> as the primary acoustic pattern in the provided sample.
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Clinical Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="medical-card"
      >
        <div className="flex items-center mb-6">
          <Shield className="w-6 h-6 text-green-600 mr-3" />
          <h3 className="text-xl font-semibold">Clinical Recommendations</h3>
        </div>
        
        <div className="prose prose-slate max-w-none">
          <p className="text-slate-700 leading-relaxed">
            {results?.combined?.explanation || "Analysis completed."}
          </p>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
            <h4 className="font-semibold text-blue-800 mb-2">Important Note:</h4>
            <p className="text-blue-700 text-sm">
              This analysis is designed to assist healthcare professionals and should not replace clinical judgment. 
              Always consult with qualified medical professionals for diagnosis and treatment decisions.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// X-ray Tab Component
const XrayTab = ({ results, uploadedFiles, getStatusColor, getConfidenceColor }) => {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Original X-ray */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="medical-card"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <FileImage className="w-6 h-6 text-primary-600 mr-3" />
              <h3 className="text-xl font-semibold">Original X-Ray</h3>
            </div>
          </div>
          
          <img
            src={uploadedFiles?.xray?.preview}
            alt="Original X-ray"
            className="w-full rounded-lg border border-slate-200"
          />
        </motion.div>

        {/* Analysis Results */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="medical-card"
        >
          <div className="flex items-center mb-6">
            <Activity className="w-6 h-6 text-primary-600 mr-3" />
            <h3 className="text-xl font-semibold">Analysis Results</h3>
          </div>
          
          <div className="space-y-6">
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Primary Diagnosis</span>
                <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(results?.xray?.prediction)}`}>
                  {results?.xray?.prediction || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Confidence Level</span>
                <span className={`font-semibold ${getConfidenceColor(results?.xray?.confidence)}`}>
                  {results?.xray?.confidence ? (results.xray.confidence * 100).toFixed(1) + '%' : 'N/A'}
                </span>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Detailed Probabilities</h4>
              <div className="space-y-3">
                {results?.xray?.diseases?.map((disease, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{disease.name}</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-24 bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${disease.probability * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">
                        {(disease.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Audio Tab Component
const AudioTab = ({ results, uploadedFiles, getStatusColor, getConfidenceColor }) => {
  if (!results?.audio) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="medical-card text-center py-12"
      >
        <FileAudio className="w-16 h-16 text-slate-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">No Audio Analysis</h3>
        <p className="text-slate-600">
          No breathing audio was provided for analysis. Only X-ray analysis results are available.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Audio Player */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="medical-card"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <FileAudio className="w-6 h-6 text-medical-600 mr-3" />
              <h3 className="text-xl font-semibold">Breathing Audio</h3>
            </div>
          </div>
          
          <div className="p-6 bg-slate-50 rounded-lg">
            <audio controls className="w-full">
              <source src={uploadedFiles?.audio?.preview} type="audio/wav" />
              Your browser does not support the audio element.
            </audio>
          </div>
        </motion.div>

        {/* Audio Analysis Results */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="medical-card"
        >
          <div className="flex items-center mb-6">
            <Activity className="w-6 h-6 text-medical-600 mr-3" />
            <h3 className="text-xl font-semibold">Audio Analysis</h3>
          </div>
          
          <div className="space-y-6">
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Breathing Pattern</span>
                <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(results.audio.prediction)}`}>
                  {results.audio.prediction}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Confidence Level</span>
                <span className={`font-semibold ${getConfidenceColor(results.audio.confidence)}`}>
                  {(results.audio.confidence * 100).toFixed(1)}%
                </span>
              </div>
            </div>
            
            <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
              <h4 className="font-semibold text-blue-800 mb-2">Detection Summary:</h4>
              <p className="text-blue-700 text-sm">
                Based on acoustic pattern matching, the model detects <strong>{results.audio.prediction}</strong>. 
                This assessment evaluates overall audio features like MFCCs, Spectrograms, and Tonnetz for clinical respiratory sounds.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// XAI Tab Component (Updated to show real Grad-CAM)
const XaiTab = ({ results, uploadedFiles }) => {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* X-ray Heatmap */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="medical-card"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Brain className="w-6 h-6 text-purple-600 mr-3" />
              <h3 className="text-xl font-semibold">X-Ray Grad-CAM Heatmap</h3>
            </div>
            <a 
              href={results?.xray?.heatmap} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-secondary text-sm flex items-center bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded transition-colors"
            >
              <Eye className="w-4 h-4 mr-2" />
              View Full
            </a>
          </div>
          
          <div className="relative bg-slate-100 rounded-lg overflow-hidden min-h-[300px] flex items-center justify-center">
            {results?.xray?.heatmap ? (
              <>
                <img
                  src={results.xray.heatmap}
                  alt="Grad-CAM Heatmap"
                  className="w-full object-contain max-h-[500px]"
                  onError={(e) => {
                    // Fallback to original image if the heatmap URL fails
                    e.target.onerror = null; 
                    e.target.src = uploadedFiles?.xray?.preview;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg pointer-events-none" />
              </>
            ) : (
              <p className="text-slate-500">Generating XAI visualization...</p>
            )}
          </div>
          
          <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-100">
            <h4 className="font-medium text-purple-800 mb-2">What the AI Focused On:</h4>
            <p className="text-sm text-purple-700">
              The highlighted regions show areas of the chest X-ray that the AI model identified as most important 
              for making its diagnosis. Red areas indicate high attention, while blue/transparent areas show lower attention.
            </p>
          </div>
        </motion.div>

        {/* Audio Spectrogram (Conditional) */}
        {results?.audio && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="medical-card"
          >
            <div className="flex items-center mb-6">
              <Brain className="w-6 h-6 text-purple-600 mr-3" />
              <h3 className="text-xl font-semibold">Audio Spectrogram Analysis</h3>
            </div>
            
            <div className="relative bg-slate-100 rounded-lg flex items-center justify-center min-h-[300px] p-8 text-center">
               <p className="text-slate-500">
                 Spectrogram visualization is currently being processed. This feature provides a frequency-time 
                 representation of the respiratory audio.
               </p>
            </div>
            
            <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-100">
              <h4 className="font-medium text-purple-800 mb-2">Audio Pattern Analysis:</h4>
              <p className="text-sm text-purple-700">
                The spectrogram visualization shows the frequency content of the breathing audio over time. 
                Highlighted segments indicate abnormal breathing patterns detected by the AI model.
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* XAI Explanation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="medical-card"
      >
        <div className="flex items-center mb-6">
          <Brain className="w-6 h-6 text-purple-600 mr-3" />
          <h3 className="text-xl font-semibold">Explainable AI (XAI) Insights</h3>
        </div>
        
        <div className="prose prose-slate max-w-none">
          <p className="text-slate-700 leading-relaxed mb-4">
            Our AI system uses advanced explainable AI techniques to provide transparency in its decision-making process:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Grad-CAM for X-rays</h4>
              <p className="text-sm text-blue-700">
                Gradient-weighted Class Activation Mapping highlights the specific regions in chest X-rays 
                that the AI model considers most important for diagnosis.
              </p>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Audio Saliency Maps</h4>
              <p className="text-sm text-green-700">
                Spectrogram analysis with highlighted segments shows which parts of the breathing audio 
                contain abnormal patterns or sounds.
              </p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-amber-50 rounded-lg border-l-4 border-amber-400">
            <h4 className="font-semibold text-amber-800 mb-2">Clinical Interpretation</h4>
            <p className="text-sm text-amber-700">
              These visualizations help healthcare professionals understand the AI's reasoning and 
              validate the model's focus areas against clinical knowledge.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ResultsSection;