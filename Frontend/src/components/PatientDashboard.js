import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Upload, FileText, Stethoscope, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import AnalysisSection from './AnalysisSection';
import { db } from '../firebase';
import { addDoc, collection, serverTimestamp, doc } from 'firebase/firestore';
import { getDoctors, getPatientConsultations, updatePatientLastConsultation } from '../utils/firestore';
import { uploadFile, buildConsultationFilePath } from '../utils/storage';
import { addFileToConsultation } from '../utils/firestore';
import { formatDate, getErrorMessage } from '../utils/helpers';
import { UPLOAD_CONFIG, ERROR_MESSAGES, SUCCESS_MESSAGES } from '../utils/constants';

const PatientDashboard = ({ user }) => {
  const [doctors, setDoctors] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [activeTab, setActiveTab] = useState('doctors'); // 'doctors', 'consultations', 'analysis'
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [isLoadingConsultations, setIsLoadingConsultations] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const fileInputRef = React.useRef(null);
  const [currentUploadConsultation, setCurrentUploadConsultation] = useState(null);

  const loadDoctorsFromFirestore = useCallback(async () => {
    return await getDoctors();
  }, []);

  const loadConsultationsFromFirestore = useCallback(async () => {
    return await getPatientConsultations(user.id);
  }, [user.id]);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [doctorsFs, consultationsFs] = await Promise.all([
        loadDoctorsFromFirestore(),
        loadConsultationsFromFirestore()
      ]);
      setDoctors(doctorsFs || []);
      setConsultations(consultationsFs || []);
    } catch (error) {
      toast.error('Failed to load data');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [loadDoctorsFromFirestore, loadConsultationsFromFirestore]);

  const loadDoctors = useCallback(async () => {
    try {
      setIsLoadingDoctors(true);
      const doctorsFs = await loadDoctorsFromFirestore();
      setDoctors(doctorsFs || []);
    } catch (error) {
      toast.error('Failed to load doctors');
      console.error(error);
    } finally {
      setIsLoadingDoctors(false);
    }
  }, [loadDoctorsFromFirestore]);

  const loadConsultations = useCallback(async () => {
    try {
      setIsLoadingConsultations(true);
      const consultationsFs = await loadConsultationsFromFirestore();
      setConsultations(consultationsFs || []);
    } catch (error) {
      toast.error('Failed to load consultations');
      console.error(error);
    } finally {
      setIsLoadingConsultations(false);
    }
  }, [loadConsultationsFromFirestore]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reload data when switching tabs
  useEffect(() => {
    if (activeTab === 'doctors' && doctors.length === 0) {
      loadDoctors();
    } else if (activeTab === 'consultations' && consultations.length === 0) {
      loadConsultations();
    }
  }, [activeTab, consultations.length, doctors.length, loadConsultations, loadDoctors]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    // Reload data when switching to doctors or consultations tab
    if (tab === 'doctors') {
      loadDoctors();
    } else if (tab === 'consultations') {
      loadConsultations();
    }
  };

  const handleSelectDoctor = async (doctorId) => {
    try {
      const doctor = doctors.find((d) => d.id === doctorId);
      await addDoc(collection(db, 'consultations'), {
        doctorId,
        doctorName: doctor?.name || doctor?.email?.split('@')?.[0] || 'Doctor',
        doctorEmail: doctor?.email || '',
        patientId: user.id,
        patientName: user.name,
        patientEmail: user.email,
        status: 'pending',
        doctor_notes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast.success('Consultation request sent');
      // Refresh consultations list and switch to consultations tab
      await loadConsultations();
      setActiveTab('consultations');
      // Record last consultation timestamp for the patient
      await updatePatientLastConsultation(user.id, doctorId);
    } catch (error) {
      toast.error('Failed to create consultation');
      console.error(error);
    }
  };

  const handleAnalysisComplete = () => {
    loadData(); // Reload to show new analysis
  };

  const handleUploadReport = async (consultationId, file) => {
    if (!file || !consultationId) {
      toast.error(ERROR_MESSAGES.UPLOAD_MISSING_FILE);
      return;
    }

    // Validate file type
    if (file.type !== UPLOAD_CONFIG.ALLOWED_TYPES[0]) {
      toast.error(ERROR_MESSAGES.UPLOAD_PDF_ONLY);
      return;
    }

    // Validate file size
    if (file.size > UPLOAD_CONFIG.MAX_FILE_SIZE) {
      toast.error(ERROR_MESSAGES.UPLOAD_TOO_LARGE);
      return;
    }

    setUploadingId(consultationId);

    try {
      console.log('Starting upload...', { consultationId, fileName: file.name, fileSize: file.size });

      // Build storage path and upload file
      const path = buildConsultationFilePath(consultationId, file.name);
      const downloadUrl = await uploadFile(path, file);

      // Record file metadata in consultation document
      await addFileToConsultation(consultationId, file.name, downloadUrl, user.id);

      toast.success(SUCCESS_MESSAGES.UPLOAD_SUCCESS);
      setUploadingId(null);
      await loadConsultations();
    } catch (error) {
      console.error('Failed to upload report:', error);
      setUploadingId(null);
      const errorMsg = getErrorMessage(error);
      toast.error(errorMsg);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
                <UserPlus className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Patient Dashboard</h1>
                <p className="text-slate-600">Welcome back, {user.name}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="medical-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">My Consultations</p>
                  <p className="text-2xl font-bold text-slate-900">{consultations.length}</p>
                </div>
                <FileText className="w-8 h-8 text-primary-600" />
              </div>
            </div>
            <div className="medical-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Available Doctors</p>
                  <p className="text-2xl font-bold text-slate-900">{doctors.length}</p>
                </div>
                <Stethoscope className="w-8 h-8 text-medical-600" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex space-x-2 mb-6">
          <button
            onClick={() => handleTabChange('doctors')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'doctors'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Stethoscope className="w-5 h-5 inline mr-2" />
            Find Doctors
          </button>
          <button
            onClick={() => handleTabChange('consultations')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'consultations'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-5 h-5 inline mr-2" />
            My Consultations
          </button>
          <button
            onClick={() => handleTabChange('analysis')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'analysis'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Upload className="w-5 h-5 inline mr-2" />
            Analysis
          </button>
        </div>

        {/* Doctors Tab */}
        {activeTab === 'doctors' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="medical-card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Available Doctors</h2>
              <button
                onClick={loadDoctors}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                disabled={isLoadingDoctors}
              >
                {isLoadingDoctors ? 'Loading...' : 'Refresh'}
              </button>
            </div>
            {isLoadingDoctors ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : doctors.length === 0 ? (
              <div className="text-center py-12">
                <Stethoscope className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 text-lg mb-2">No doctors available</p>
                <p className="text-sm text-slate-500">Please check back later or contact support.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {doctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow bg-white"
                  >
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                        <Stethoscope className="w-6 h-6 text-primary-600" />
                      </div>
                      <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="font-semibold text-slate-900">Dr. {doctor.name || doctor.email?.split('@')[0]}</h3>
                            <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${doctor.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                              {doctor.isActive ? 'Active' : 'Offline'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600">{doctor.email}</p>
                          {doctor.lastLogin && (
                            <p className="text-xs text-slate-500 mt-1">Last login: {doctor.lastLogin.toLocaleString()}</p>
                          )}
                        {doctor.specialization && (
                          <p className="text-xs text-slate-500 mt-1">{doctor.specialization}</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleSelectDoctor(doctor.id)}
                      className="btn-primary w-full"
                    >
                      Choose This Doctor
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Consultations Tab */}
        {activeTab === 'consultations' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">My Consultations</h2>
              <button
                onClick={loadConsultations}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                disabled={isLoadingConsultations}
              >
                {isLoadingConsultations ? 'Loading...' : 'Refresh'}
              </button>
            </div>
            {isLoadingConsultations ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : consultations.length === 0 ? (
              <div className="medical-card text-center py-12">
                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 text-lg mb-2">No consultations yet</p>
                <p className="text-sm text-slate-500 mb-4">Start by finding a doctor to create your first consultation.</p>
                <button
                  onClick={() => handleTabChange('doctors')}
                  className="btn-primary"
                >
                  Find a Doctor
                </button>
              </div>
            ) : (
              consultations.map((consultation) => (
                <div key={consultation.id} className="medical-card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        Dr. {consultation.doctorName || consultation.doctor_name}
                      </h3>
                      <p className="text-sm text-slate-600">
                        Created:{' '}
                        {consultation.createdAt?.toDate
                          ? consultation.createdAt.toDate().toLocaleDateString()
                          : (consultation.created_at ? new Date(consultation.created_at).toLocaleDateString() : '')}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        consultation.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : consultation.status === 'completed'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {consultation.status}
                    </span>
                  </div>

                  {/* Doctor Notes */}
                  {consultation.doctor_notes && (
                    <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold mb-2 flex items-center">
                        <FileText className="w-4 h-4 mr-2" />
                        Doctor's Consultation Notes
                      </h4>
                      <p className="text-slate-700">{consultation.doctor_notes}</p>
                      {consultation.updatedAt?.toDate && (
                        <p className="text-xs text-slate-500 mt-2">
                          Updated: {consultation.updatedAt.toDate().toLocaleString()}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="border-t border-slate-200 pt-4 mt-4">
                    <p className="text-sm text-slate-600">
                      Tip: use the <span className="font-medium">Analysis</span> tab to run an AI analysis and share results with your doctor.
                    </p>
                  </div>

                  {consultation.status === 'pending' && !consultation.doctor_notes && (
                    <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <p className="text-sm text-yellow-800 flex items-center">
                        <Clock className="w-4 h-4 mr-2" />
                        Waiting for doctor's consultation...
                      </p>
                    </div>
                  )}

                  {/* Reports / Files Section */}
                    <div className="mt-4">
                      {/* Global hidden file input used to select files for any consultation */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/pdf"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          const cid = currentUploadConsultation;
                          if (f && cid) {
                            handleUploadReport(cid, f);
                          }
                          e.target.value = null;
                          setCurrentUploadConsultation(null);
                        }}
                      />
                    {consultation.files && consultation.files.length > 0 && (
                      <div className="mb-3">
                        <h4 className="font-semibold mb-2">Files</h4>
                        <ul className="space-y-2">
                          {consultation.files.map((f, idx) => (
                            <li key={idx} className="text-sm">
                              <a href={f.url} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline">
                                {f.name || `report-${idx+1}.pdf`}
                              </a>
                              <span className="text-xs text-slate-500 ml-2">{f.type || 'file'}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          if (uploadingId === consultation.id) return;
                          setCurrentUploadConsultation(consultation.id);
                          if (fileInputRef.current) fileInputRef.current.click();
                        }}
                        className={`btn-secondary ${uploadingId === consultation.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={uploadingId === consultation.id}
                      >
                        {uploadingId === consultation.id ? 'Uploading...' : 'Upload PDF Report'}
                      </button>
                      <p className="text-sm text-slate-500">(PDF only)</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}

        {/* Analysis Tab - Common Feature */}
        {activeTab === 'analysis' && (
          <AnalysisSection onAnalysisComplete={handleAnalysisComplete} />
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
