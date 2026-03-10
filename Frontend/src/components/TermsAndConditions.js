import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, CheckCircle, X, ArrowLeft } from 'lucide-react';

const TermsAndConditions = ({ onClose, isModal = false }) => {
  const [acceptedSections, setAcceptedSections] = useState(new Set());

  const toggleSection = (sectionId) => {
    const newAccepted = new Set(acceptedSections);
    if (newAccepted.has(sectionId)) {
      newAccepted.delete(sectionId);
    } else {
      newAccepted.add(sectionId);
    }
    setAcceptedSections(newAccepted);
  };

  const sections = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms',
      content: `By accessing and using X-AID ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.`
    },
    {
      id: 'description',
      title: '2. Service Description',
      content: `X-AID is an AI-powered medical diagnostic tool designed to assist healthcare professionals in analyzing chest X-rays and breathing audio for lung disease detection. The Service provides:
      
• Automated analysis of medical images using artificial intelligence
• Clinical decision support tools
• Diagnostic reports and visualizations
• Consultation management features

The Service is intended to assist, not replace, professional medical judgment. All diagnoses and treatment decisions must be made by qualified healthcare professionals.`
    },
    {
      id: 'medical',
      title: '3. Medical Disclaimer',
      content: `IMPORTANT: X-AID is a diagnostic support tool and does not constitute medical advice, diagnosis, or treatment.

• The Service is not a substitute for professional medical judgment
• Results should always be reviewed and validated by qualified healthcare professionals
• The Service should not be used as the sole basis for medical decisions
• Users are responsible for verifying all diagnostic information
• The Service does not guarantee accuracy or completeness of results
• In case of medical emergencies, contact emergency services immediately

By using this Service, you acknowledge that you understand these limitations and agree to use the Service responsibly.`
    },
    {
      id: 'user',
      title: '4. User Accounts and Responsibilities',
      content: `4.1 Account Registration
• You must provide accurate, current, and complete information during registration
• You are responsible for maintaining the confidentiality of your account credentials
• You must notify us immediately of any unauthorized use of your account
• You are responsible for all activities that occur under your account

4.2 User Roles
• Patient/User accounts: For individuals seeking medical analysis
• Doctor accounts: For licensed healthcare professionals
• You must accurately represent your role and qualifications
• Misrepresentation may result in account termination

4.3 Prohibited Activities
You agree NOT to:
• Use the Service for any illegal or unauthorized purpose
• Upload malicious code, viruses, or harmful files
• Attempt to reverse engineer or compromise the Service
• Share your account credentials with others
• Use the Service in violation of any applicable laws or regulations`
    },
    {
      id: 'data',
      title: '5. Data Privacy and Security',
      content: `5.1 Medical Data
• All medical data uploaded to the Service is treated with the highest level of confidentiality
• We comply with applicable data protection regulations (HIPAA, GDPR, etc.)
• Medical images and data are encrypted in transit and at rest
• Data is stored securely and accessed only by authorized personnel

5.2 Data Usage
• Medical data is used solely for providing diagnostic analysis
• We do not sell or share your medical data with third parties
• Data may be used for service improvement in anonymized form
• You retain ownership of all data you upload

5.3 Data Retention
• Medical records are retained as required by applicable regulations
• You may request deletion of your data subject to legal requirements
• Backup copies may be retained for disaster recovery purposes`
    },
    {
      id: 'intellectual',
      title: '6. Intellectual Property',
      content: `6.1 Service Ownership
• All content, features, and functionality of the Service are owned by X-AID
• The AI models, algorithms, and software are proprietary
• Trademarks, logos, and brand names are protected intellectual property

6.2 User Content
• You retain ownership of medical data and content you upload
• By uploading content, you grant us a license to use it for providing the Service
• You represent that you have the right to upload and share the content

6.3 Restrictions
• You may not copy, modify, or distribute the Service without permission
• You may not use our intellectual property for commercial purposes
• Reverse engineering or decompiling is strictly prohibited`
    },
    {
      id: 'liability',
      title: '7. Limitation of Liability',
      content: `7.1 Service Availability
• We strive to maintain high availability but do not guarantee uninterrupted service
• The Service may be unavailable due to maintenance, updates, or technical issues
• We are not liable for any losses resulting from service unavailability

7.2 Diagnostic Accuracy
• While we strive for accuracy, AI-based diagnostics are not infallible
• We do not guarantee the accuracy, completeness, or reliability of results
• False positives and false negatives may occur
• Results should always be validated by qualified professionals

7.3 Limitation of Damages
TO THE MAXIMUM EXTENT PERMITTED BY LAW:
• X-AID shall not be liable for any indirect, incidental, or consequential damages
• Our total liability shall not exceed the amount you paid for the Service
• We are not liable for any medical decisions made based on Service results
• You assume all risks associated with using the Service`
    },
    {
      id: 'indemnification',
      title: '8. Indemnification',
      content: `You agree to indemnify, defend, and hold harmless X-AID, its officers, directors, employees, and agents from and against any claims, damages, losses, liabilities, and expenses (including legal fees) arising from:

• Your use or misuse of the Service
• Your violation of these Terms
• Your violation of any rights of another party
• Any medical decisions or actions taken based on Service results
• Any content you upload or share through the Service`
    },
    {
      id: 'termination',
      title: '9. Termination',
      content: `9.1 Termination by You
• You may terminate your account at any time
• Termination does not affect your liability for obligations incurred before termination
• Data retention policies apply after account termination

9.2 Termination by Us
We may terminate or suspend your account immediately if:
• You violate these Terms
• You engage in fraudulent or illegal activities
• You misuse the Service or compromise its security
• Required by law or regulatory authorities

9.3 Effect of Termination
• Your right to use the Service immediately ceases
• We may delete your account and data (subject to legal requirements)
• Provisions that by their nature should survive will remain in effect`
    },
    {
      id: 'modifications',
      title: '10. Modifications to Terms',
      content: `• We reserve the right to modify these Terms at any time
• Material changes will be notified via email or Service notification
• Continued use of the Service after changes constitutes acceptance
• If you do not agree to modified Terms, you must stop using the Service
• Your use of the Service is subject to the Terms in effect at the time of use`
    },
    {
      id: 'governing',
      title: '11. Governing Law',
      content: `• These Terms are governed by the laws of India
• Any disputes shall be subject to the exclusive jurisdiction of courts in Mumbai, India
• If any provision is found unenforceable, the remaining provisions shall remain in effect`
    },
    {
      id: 'contact',
      title: '12. Contact Information',
      content: `For questions about these Terms and Conditions, please contact us:

Email: 1022262@comp.fcrit.ac.in, 1022222@comp.fcrit.ac.in, 1022264@comp.fcrit.ac.in, 1022245@comp.fcrit.ac.in
Address: Father Agnel Technical Education Complex, near Noor Masjid, Juhu Nagar, Sector 9A, Vashi, Navi Mumbai, Maharashtra 400703`
    }
  ];

  const allAccepted = sections.length === acceptedSections.size;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={isModal ? 'fixed inset-0 z-50 overflow-y-auto' : 'min-h-screen'}
    >
      {isModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      )}
      
      <div className={isModal ? 'relative min-h-screen flex items-center justify-center p-4' : ''}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`glass-effect rounded-2xl p-6 md:p-8 max-w-4xl mx-auto ${isModal ? 'max-h-[90vh] overflow-y-auto' : ''}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Terms and Conditions</h1>
                <p className="text-sm text-slate-600">Last updated: January 2026</p>
              </div>
            </div>
            {isModal && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-slate-600" />
              </button>
            )}
          </div>

          {/* Introduction */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-slate-700">
              <strong>Please read these Terms and Conditions carefully</strong> before using X-AID. 
              By using our Service, you agree to be bound by these Terms. If you do not agree to 
              any part of these Terms, you may not use the Service.
            </p>
          </div>

          {/* Terms Sections */}
          <div className="space-y-4 mb-6">
            {sections.map((section, index) => {
              const isAccepted = acceptedSections.has(section.id);
              return (
                <motion.div
                  key={section.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border border-slate-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-start space-x-3">
                    <button
                      onClick={() => toggleSection(section.id)}
                      className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                        isAccepted
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'border-slate-300 hover:border-primary-400'
                      }`}
                    >
                      {isAccepted && <CheckCircle className="w-4 h-4" />}
                    </button>
                    <div className="flex-1">
                      <h2 className="text-lg font-semibold text-slate-900 mb-2">
                        {section.title}
                      </h2>
                      <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                        {section.content}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Acceptance Summary */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center ${
                allAccepted
                  ? 'bg-green-600 border-green-600 text-white'
                  : 'border-slate-300'
              }`}>
                {allAccepted && <CheckCircle className="w-4 h-4" />}
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {allAccepted ? 'All sections reviewed' : 'Review all sections'}
                </p>
                <p className="text-sm text-slate-600">
                  {acceptedSections.size} of {sections.length} sections reviewed
                </p>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            {!isModal && (
              <button
                onClick={() => window.history.back()}
                className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Go Back</span>
              </button>
            )}
            <div className="ml-auto flex space-x-3">
              {isModal && (
                <button
                  onClick={onClose}
                  className="px-6 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Close
                </button>
              )}
              <button
                onClick={() => {
                  if (isModal) {
                    onClose();
                  } else {
                    window.history.back();
                  }
                }}
                className="btn-primary px-6 py-2"
              >
                {allAccepted ? 'I Understand' : 'Continue'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default TermsAndConditions;
