import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, FileText, Activity, Stethoscope, FileCheck, User } from 'lucide-react';
import toast from 'react-hot-toast';
import AnalysisSection from './AnalysisSection';
import { db } from '../firebase';
import { collection, doc, getDoc, getDocs, limit, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';

const DoctorDashboard = ({ user }) => {
  const [consultations, setConsultations] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatientFiles, setSelectedPatientFiles] = useState(null);
  const [selectedPatientName, setSelectedPatientName] = useState('');
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('patients'); // 'patients', 'consultations', 'analysis'

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);

      // Load consultations assigned to this doctor
      const cq = query(
        collection(db, 'consultations'),
        where('doctorId', '==', user.id),
        limit(100)
      );
      const csnap = await getDocs(cq);
      const consultationsFs = csnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setConsultations(consultationsFs);

      // Derive patients list from consultations
      const uniquePatientIds = Array.from(
        new Set(consultationsFs.map((c) => c.patientId).filter(Boolean))
      );

      const patientDocs = await Promise.all(
        uniquePatientIds.map(async (pid) => {
          const u = await getDoc(doc(db, 'allUsers', pid));
          const data = u.exists() ? u.data() : {};
          // Determine last consultation with this doctor (prefer stored field)
          const storedLast = data.lastConsultations && data.lastConsultations[user.id];
          // Fallback: derive from consultations list
          const related = consultationsFs.filter((c) => c.patientId === pid && c.doctorId === user.id);
          let derivedLast = null;
          if (related.length > 0) {
            // Find latest createdAt
            const latest = related.reduce((acc, cur) => {
              const cand = cur.createdAt?.toDate ? cur.createdAt.toDate() : (cur.created_at ? new Date(cur.created_at) : null);
              if (!acc) return cand;
              if (!cand) return acc;
              return cand > acc ? cand : acc;
            }, null);
            derivedLast = latest;
          }

          // Count files uploaded across all consultations for this patient
          const relatedConsultations = consultationsFs.filter((c) => c.patientId === pid);
          const filesCount = relatedConsultations.reduce((acc, cur) => acc + (cur.files ? cur.files.length : 0), 0);

          return {
            id: pid,
            name: data.name || 'Patient',
            email: data.email || '',
            consultations_count: relatedConsultations.length,
            files_count: filesCount,
            lastConsultation: storedLast || derivedLast || null,
          };
        })
      );
      setPatients(patientDocs);
    } catch (error) {
      toast.error('Failed to load data');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveNotes = async () => {
    if (!selectedConsultation) return;
    
    try {
      await updateDoc(doc(db, 'consultations', selectedConsultation.id), {
        doctor_notes: notes,
        status: 'active',
        updatedAt: serverTimestamp(),
      });
      toast.success('Notes saved successfully');
      setNotes('');
      setSelectedConsultation(null);
      loadData();
    } catch (error) {
      toast.error('Failed to save notes');
    }
  };

  const handleAnalysisComplete = () => {
    loadData(); // Reload to show new analysis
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
                <Stethoscope className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Doctor Dashboard</h1>
                <p className="text-slate-600">Welcome back, Dr. {user.name}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="medical-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Total Patients</p>
                  <p className="text-2xl font-bold text-slate-900">{patients.length}</p>
                </div>
                <Users className="w-8 h-8 text-primary-600" />
              </div>
            </div>
            <div className="medical-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Active Consultations</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {consultations.filter(c => c.status === 'active').length}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-medical-600" />
              </div>
            </div>
            <div className="medical-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Total Reports</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {consultations.length}
                  </p>
                </div>
                <FileCheck className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex space-x-2 mb-6">
          <button
            onClick={() => setActiveTab('patients')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'patients'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-5 h-5 inline mr-2" />
            Patients
          </button>
          <button
            onClick={() => setActiveTab('consultations')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'consultations'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-5 h-5 inline mr-2" />
            Consultations
          </button>
          <button
            onClick={() => setActiveTab('analysis')}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'analysis'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-5 h-5 inline mr-2" />
            Analysis
          </button>
        </div>

        {/* Patients Tab */}
        {activeTab === 'patients' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="medical-card"
          >
            <h2 className="text-2xl font-bold mb-6">Patient History</h2>
            {patients.length === 0 ? (
              <p className="text-slate-600 text-center py-8">No patients yet</p>
            ) : (
              <div className="space-y-4">
                {patients.map((patient) => (
                  <div
                    key={patient.id}
                    className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-primary-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{patient.name}</h3>
                          <p className="text-sm text-slate-600">{patient.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-600">
                          {patient.consultations_count} consultation(s)
                        </p>
                        <p className="text-sm text-slate-600">
                          {patient.files_count} file(s) uploaded
                        </p>
                          {patient.files_count > 0 && (
                            <div className="mt-2">
                              <button
                                onClick={() => {
                                  const files = consultations
                                    .filter((c) => c.patientId === patient.id)
                                    .flatMap((c) => (c.files || []).map((f) => ({ ...f, consultationId: c.id, createdAt: c.createdAt })));
                                  setSelectedPatientFiles(files);
                                  setSelectedPatientName(patient.name);
                                }}
                                className="text-sm text-primary-600 hover:underline"
                              >
                                View files
                              </button>
                            </div>
                          )}
                        <p className="text-sm text-slate-600">
                          Last consulted:{' '}
                          {patient.lastConsultation && patient.lastConsultation.toDate
                            ? patient.lastConsultation.toDate().toLocaleDateString()
                            : (patient.lastConsultation ? new Date(patient.lastConsultation).toLocaleDateString() : '—')}
                        </p>
                      </div>
                    </div>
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
            {consultations.length === 0 ? (
              <div className="medical-card text-center py-8">
                <p className="text-slate-600">No consultations yet</p>
              </div>
            ) : (
              consultations.map((consultation) => (
                <div key={consultation.id} className="medical-card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        {consultation.patientName || consultation.patient_name || 'Patient'}
                      </h3>
                      <p className="text-sm text-slate-600">{consultation.patientEmail || consultation.patient_email || ''}</p>
                      <p className="text-xs text-slate-500 mt-1">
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

                  <div className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-sm text-slate-600">
                      Consultation request details are shown here. (AI analysis is available in the Analysis tab.)
                    </p>
                  </div>

                  {/* Doctor Notes */}
                  {consultation.doctor_notes && (
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold mb-1">Your Notes</h4>
                      <p className="text-sm text-slate-700">{consultation.doctor_notes}</p>
                    </div>
                  )}

                  {/* Files for this consultation */}
                  {consultation.files && consultation.files.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold mb-2">Attached Files</h4>
                      <ul className="space-y-2">
                        {consultation.files.map((f, idx) => (
                          <li key={idx} className="text-sm">
                            <a href={f.url} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline">
                              {f.name || `file-${idx+1}`}
                            </a>
                            <span className="text-xs text-slate-500 ml-2">{f.type || 'file'}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Add Notes Button */}
                  <button
                    onClick={() => {
                      setSelectedConsultation(consultation);
                      setNotes(consultation.doctor_notes || '');
                    }}
                    className="btn-primary text-sm"
                  >
                    {consultation.doctor_notes ? 'Update Notes' : 'Add Notes'}
                  </button>
                </div>
              ))
            )}
          </motion.div>
        )}

        {/* Analysis Tab - Common Feature */}
        {activeTab === 'analysis' && (
          <AnalysisSection onAnalysisComplete={handleAnalysisComplete} />
        )}

        {/* Notes Modal */}
        {selectedConsultation && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl p-6 max-w-2xl w-full"
            >
              <h3 className="text-xl font-bold mb-4">
                Add Notes for {selectedConsultation.patientName || selectedConsultation.patient_name || 'Patient'}
              </h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full h-48 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter consultation notes, diagnosis, recommendations..."
              />
              <div className="flex space-x-3 mt-4">
                <button onClick={handleSaveNotes} className="btn-primary flex-1">
                  Save Notes
                </button>
                <button
                  onClick={() => {
                    setSelectedConsultation(null);
                    setNotes('');
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
        {/* Patient Files Modal */}
        {selectedPatientFiles && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl p-6 max-w-3xl w-full max-h-[80vh] overflow-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Files for {selectedPatientName}</h3>
                <button
                  onClick={() => setSelectedPatientFiles(null)}
                  className="text-slate-500 hover:text-slate-800"
                >
                  Close
                </button>
              </div>
              {selectedPatientFiles.length === 0 ? (
                <p className="text-slate-600">No files found.</p>
              ) : (
                <ul className="space-y-3">
                  {selectedPatientFiles.map((f, idx) => (
                    <li key={idx} className="flex items-center justify-between border rounded p-3">
                      <div>
                        <a href={f.url} target="_blank" rel="noreferrer" className="font-medium text-primary-600 hover:underline">
                          {f.name || `file-${idx+1}`}
                        </a>
                        <div className="text-xs text-slate-500">Type: {f.type || 'file'}</div>
                        <div className="text-xs text-slate-500">Consultation: {f.consultationId}</div>
                      </div>
                      <div className="text-xs text-slate-500">
                        {f.uploadedAt?.toDate ? f.uploadedAt.toDate().toLocaleString() : (f.uploadedAt ? new Date(f.uploadedAt).toLocaleString() : '')}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
