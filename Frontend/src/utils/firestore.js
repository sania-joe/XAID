/**
 * Firestore service for database operations
 */

import {
  doc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
  query,
  collection,
  where,
  getDocs,
  getDoc,
  limit,
} from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Add a file metadata to a consultation's files array
 * @param {string} consultationId - Consultation ID
 * @param {string} fileName - Original filename
 * @param {string} fileUrl - Download URL from Storage
 * @param {string} userId - User ID who uploaded
 * @returns {Promise<void>}
 */
export const addFileToConsultation = async (consultationId, fileName, fileUrl, userId) => {
  try {
    const consultationRef = doc(db, 'consultations', consultationId);
    await updateDoc(consultationRef, {
      files: arrayUnion({
        name: fileName,
        url: fileUrl,
        type: 'report',
        uploadedAt: serverTimestamp(),
        uploadedBy: userId,
      }),
      updatedAt: serverTimestamp(),
    });
    console.log('Consultation document updated with file metadata');
  } catch (error) {
    console.error('Failed to update consultation document:', error);
    throw error;
  }
};

/**
 * Update consultation notes
 * @param {string} consultationId - Consultation ID
 * @param {string} notes - Notes content
 * @returns {Promise<void>}
 */
export const updateConsultationNotes = async (consultationId, notes) => {
  try {
    const consultationRef = doc(db, 'consultations', consultationId);
    await updateDoc(consultationRef, {
      doctor_notes: notes,
      status: 'active',
      updatedAt: serverTimestamp(),
    });
    console.log('Consultation notes updated');
  } catch (error) {
    console.error('Failed to update consultation notes:', error);
    throw error;
  }
};

/**
 * Fetch consultations for a patient
 * @param {string} patientId - Patient ID
 * @returns {Promise<Array>} Array of consultation documents
 */
export const getPatientConsultations = async (patientId) => {
  try {
    const q = query(
      collection(db, 'consultations'),
      where('patientId', '==', patientId),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error('Failed to fetch patient consultations:', error);
    throw error;
  }
};

/**
 * Fetch consultations for a doctor
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<Array>} Array of consultation documents
 */
export const getDoctorConsultations = async (doctorId) => {
  try {
    const q = query(
      collection(db, 'consultations'),
      where('doctorId', '==', doctorId),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error('Failed to fetch doctor consultations:', error);
    throw error;
  }
};

/**
 * Fetch doctors from Firestore
 * @returns {Promise<Array>} Array of doctor objects with activity status
 */
export const getDoctors = async () => {
  try {
    const q = query(
      collection(db, 'allUsers'),
      where('role', '==', 'doctor'),
      limit(50)
    );
    const snapshot = await getDocs(q);

    const ACTIVE_MS = 15 * 60 * 1000; // 15 minutes

    return snapshot.docs.map((d) => {
      const data = d.data() || {};
      const rawLast = data.lastLogin || data.last_login || data.lastLoggedIn || data.lastLoginAt;

      let lastLoginDate = null;
      if (rawLast) {
        if (typeof rawLast.toDate === 'function') {
          lastLoginDate = rawLast.toDate();
        } else {
          try {
            lastLoginDate = new Date(rawLast);
          } catch (e) {
            lastLoginDate = null;
          }
        }
      }

      const isActive = lastLoginDate ? Date.now() - lastLoginDate.getTime() <= ACTIVE_MS : false;

      return {
        id: d.id,
        ...data,
        lastLogin: lastLoginDate,
        isActive,
      };
    });
  } catch (error) {
    console.error('Failed to fetch doctors:', error);
    throw error;
  }
};

/**
 * Fetch a single user from Firestore
 * @param {string} userId - User ID
 * @returns {Promise<Object|null>} User document or null
 */
export const getUser = async (userId) => {
  try {
    const userRef = doc(db, 'allUsers', userId);
    const userDoc = await getDoc(userRef);
    return userDoc.exists() ? userDoc.data() : null;
  } catch (error) {
    console.error('Failed to fetch user:', error);
    throw error;
  }
};

/**
 * Update patient last consultation timestamp
 * @param {string} patientId - Patient ID
 * @param {string} doctorId - Doctor ID
 * @returns {Promise<void>}
 */
export const updatePatientLastConsultation = async (patientId, doctorId) => {
  try {
    const patientRef = doc(db, 'allUsers', patientId);
    const field = `lastConsultations.${doctorId}`;
    await updateDoc(patientRef, {
      [field]: serverTimestamp(),
    });
    console.log('Patient last consultation updated');
  } catch (error) {
    console.warn('Failed to update patient last consultation:', error);
    // Not critical, don't throw
  }
};
