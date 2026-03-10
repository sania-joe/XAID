import React from 'react';
import { motion } from 'framer-motion';
import { 
  Heart,
  Brain,
  Shield,
  Zap
} from 'lucide-react';

const AboutSection = () => {

  const team = [
    {
      name: "Iris Varghese",
      email: "1022262@comp.fcrit.ac.in"
    },
    {
      name: "Olive Daniel",
      email: "1022222@comp.fcrit.ac.in"
    },
    {
      name: "Ruvina Vas",
      email: "1022264@comp.fcrit.ac.in"
    },
    {
      name: "Sania Joseph",
      email: "1022245@comp.fcrit.ac.in"
    }
  ];

  const values = [
    {
      icon: <Heart className="w-12 h-12 text-red-500" />,
      title: "Patient-Centered",
      description: "Every decision we make prioritizes patient safety and outcomes above all else."
    },
    {
      icon: <Brain className="w-12 h-12 text-blue-500" />,
      title: "Evidence-Based",
      description: "Our AI models are built on rigorous scientific research and clinical validation."
    },
    {
      icon: <Shield className="w-12 h-12 text-green-500" />,
      title: "Secure & Compliant",
      description: "We maintain the highest standards of data security and regulatory compliance."
    },
    {
      icon: <Zap className="w-12 h-12 text-yellow-500" />,
      title: "Innovation",
      description: "Continuously advancing the boundaries of what's possible in medical AI."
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
          About X-AID
        </h1>
        <p className="text-xl text-slate-600 mb-8 max-w-4xl mx-auto">
          X-AID is revolutionizing healthcare through advanced artificial intelligence, 
          empowering medical professionals with accurate, fast, and explainable diagnostic tools 
          for better patient outcomes.
        </p>
      </motion.section>

      {/* Mission Statement */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/50 rounded-2xl p-8"
      >
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
          <p className="text-lg text-slate-700 leading-relaxed">
            To democratize access to advanced medical diagnostics by providing healthcare professionals 
            with cutting-edge AI tools that enhance accuracy, reduce diagnostic time, and improve patient care. 
            We believe that every patient deserves the best possible diagnosis, regardless of location or resources.
          </p>
        </div>
      </motion.section>


      {/* Values Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {values.map((value, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="medical-card"
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {value.icon}
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                  <p className="text-slate-600">{value.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Team Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <h2 className="text-3xl font-bold text-center mb-12">Meet Our Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {team.map((member, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="medical-card text-center"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-medical-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {member.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{member.name}</h3>
              <p className="text-slate-600 text-sm">{member.email}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>


    </motion.div>
  );
};

export default AboutSection;
