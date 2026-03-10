import React from 'react';
import { motion } from 'framer-motion';
import { 
  Heart, 
  Activity, 
  Shield, 
  Brain, 
  Zap, 
  Users, 
  Clock, 
  CheckCircle,
  FileText,
  Camera,
  Mic,
  Settings
} from 'lucide-react';

const FeaturesSection = ({ onNavigate }) => {
  const mainFeatures = [
    {
      icon: <Heart className="w-12 h-12 text-primary-600" />,
      title: "Chest X-Ray Analysis",
      description: "Advanced AI models analyze chest X-rays for lung disease detection with high accuracy.",
      details: [
        "Deep learning CNN models trained on 100,000+ medical images",
        "Support for multiple lung conditions (Pneumonia, COVID-19, Tuberculosis)",
        "Real-time analysis with results in under 30 seconds",
        "Grad-CAM heatmaps showing AI attention areas"
      ],
      benefits: ["Early disease detection", "Reduced false negatives", "Consistent analysis", "24/7 availability"]
    },
    {
      icon: <Activity className="w-12 h-12 text-medical-600" />,
      title: "Breathing Audio Analysis",
      description: "Optional breathing audio recording analysis for comprehensive respiratory assessment.",
      details: [
        "Advanced audio signal processing algorithms",
        "Detection of wheezing, crackles, and other abnormalities",
        "Spectrogram visualization for audio patterns",
        "Integration with X-ray findings for comprehensive diagnosis"
      ],
      benefits: ["Enhanced accuracy", "Non-invasive testing", "Complementary data", "Patient comfort"]
    },
    {
      icon: <Brain className="w-12 h-12 text-purple-600" />,
      title: "Explainable AI",
      description: "Grad-CAM heatmaps and audio visualizations show exactly what the AI focuses on.",
      details: [
        "Visual heatmaps highlighting suspicious areas",
        "Confidence scores for each prediction",
        "Detailed probability distributions",
        "Step-by-step analysis explanations"
      ],
      benefits: ["Transparent AI", "Clinical trust", "Educational value", "Regulatory compliance"]
    },
    {
      icon: <Shield className="w-12 h-12 text-green-600" />,
      title: "Clinical Decision Support",
      description: "Detailed reports with confidence scores to aid healthcare professionals.",
      details: [
        "Comprehensive diagnostic reports",
        "Risk stratification and recommendations",
        "Integration with hospital systems",
        "Audit trails and documentation"
      ],
      benefits: ["Improved outcomes", "Reduced errors", "Time savings", "Better patient care"]
    }
  ];

  const additionalFeatures = [
    {
      icon: <Zap className="w-8 h-8 text-yellow-500" />,
      title: "Lightning Fast",
      description: "Get results in seconds, not hours"
    },
    {
      icon: <Users className="w-8 h-8 text-blue-500" />,
      title: "Multi-User Support",
      description: "Perfect for hospitals and clinics"
    },
    {
      icon: <Clock className="w-8 h-8 text-green-500" />,
      title: "24/7 Availability",
      description: "Always ready when you need it"
    },
    {
      icon: <FileText className="w-8 h-8 text-indigo-500" />,
      title: "Detailed Reports",
      description: "Comprehensive documentation"
    }
  ];

  const workflowSteps = [
    {
      step: 1,
      icon: <Camera className="w-8 h-8" />,
      title: "Upload X-Ray",
      description: "Simply drag and drop your chest X-ray image"
    },
    {
      step: 2,
      icon: <Mic className="w-8 h-8" />,
      title: "Record Audio (Optional)",
      description: "Add breathing audio for enhanced accuracy"
    },
    {
      step: 3,
      icon: <Brain className="w-8 h-8" />,
      title: "AI Analysis",
      description: "Advanced algorithms process your data"
    },
    {
      step: 4,
      icon: <FileText className="w-8 h-8" />,
      title: "Get Results",
      description: "Receive detailed diagnostic report"
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-20"
    >
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-text">
          Powerful Features
        </h1>
        <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
          X-AID combines cutting-edge AI technology with clinical expertise to deliver accurate, 
          fast, and explainable lung disease detection.
        </p>
      </motion.section>

      {/* Main Features */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {mainFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              className="medical-card"
            >
              <div className="flex items-start space-x-4 mb-4">
                <div className="flex-shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-2xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-slate-600 mb-4">{feature.description}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-800 mb-2">Key Capabilities:</h4>
                  <ul className="space-y-1">
                    {feature.details.map((detail, idx) => (
                      <li key={idx} className="flex items-center space-x-2 text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-slate-800 mb-2">Benefits:</h4>
                  <div className="flex flex-wrap gap-2">
                    {feature.benefits.map((benefit, idx) => (
                      <span 
                        key={idx}
                        className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Workflow Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/50 rounded-2xl p-8"
      >
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {workflowSteps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="text-center"
            >
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-medical-500 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                  {step.icon}
                </div>
                {index < workflowSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-primary-500 to-transparent transform translate-x-4"></div>
                )}
              </div>
              <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-3">
                {step.step}
              </div>
              <h3 className="font-semibold mb-2">{step.title}</h3>
              <p className="text-slate-600 text-sm">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Additional Features Grid */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className="text-3xl font-bold text-center mb-12">Additional Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {additionalFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              className="medical-card text-center hover:scale-105 transition-transform duration-200"
            >
              <div className="flex justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-slate-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Technology Stack */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-gradient-to-r from-primary-50 to-medical-50 rounded-2xl p-8"
      >
        <h2 className="text-3xl font-bold text-center mb-12">Powered by Advanced Technology</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-center max-w-4xl mx-auto">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">Deep Learning</h3>
            <p className="text-slate-600 text-sm">CNN and Transformer models</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="font-semibold mb-2">Real-time</h3>
            <p className="text-slate-600 text-sm">Instant results processing</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Settings className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="font-semibold mb-2">Customizable</h3>
            <p className="text-slate-600 text-sm">Configurable for your needs</p>
          </div>
        </div>
      </motion.section>

      {/* Call to Action */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="text-center"
      >
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-8 shadow-lg">
          <h2 className="text-3xl font-bold mb-4">Ready to Experience X-AID?</h2>
          <p className="text-xl text-slate-600 mb-8">
            Start analyzing chest X-rays with our advanced AI technology today.
          </p>
          <div className="flex justify-center">
            <button 
              onClick={() => onNavigate && onNavigate('upload')}
              className="btn-primary text-lg px-8 py-4"
            >
              Try Demo Now
            </button>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
};

export default FeaturesSection;
