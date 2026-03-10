/**
 * Firebase Storage service for file uploads and management
 */

import { ref as storageRef, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../firebase';

/**
 * Upload a file to Firebase Storage with progress tracking
 * @param {string} path - Storage path (e.g., 'consultations/{id}/reports/{filename}')
 * @param {File} file - File to upload
 * @param {function} onProgress - Callback for progress updates (optional)
 * @returns {Promise<string>} Download URL of the uploaded file
 */
export const uploadFile = async (path, file, onProgress = null) => {
  try {
    const ref = storageRef(storage, path);
    console.log('Storage ref created:', ref.fullPath);

    const uploadTask = uploadBytesResumable(ref, file);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          if (!snapshot.totalBytes) return;
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log('Upload progress:', Math.round(progress) + '%');
          if (onProgress) {
            onProgress(progress);
          }
        },
        (error) => {
          console.error('Upload failed (storage error):', error);
          reject(error);
        },
        async () => {
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            console.log('Download URL obtained:', downloadUrl);
            resolve(downloadUrl);
          } catch (e) {
            console.error('Failed to get download URL:', e);
            reject(e);
          }
        }
      );
    });
  } catch (error) {
    console.error('Upload initialization failed:', error);
    throw error;
  }
};

/**
 * Delete a file from Firebase Storage
 * @param {string} path - Storage path to the file
 * @returns {Promise<void>}
 */
export const deleteFile = async (path) => {
  try {
    const ref = storageRef(storage, path);
    await deleteObject(ref);
    console.log('File deleted:', path);
  } catch (error) {
    console.error('Delete failed:', error);
    throw error;
  }
};

/**
 * Build a storage path for consultation files
 * @param {string} consultationId - Consultation ID
 * @param {string} filename - Original filename
 * @returns {string} Full storage path
 */
export const buildConsultationFilePath = (consultationId, filename) => {
  const timestamp = Date.now();
  const sanitizedName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `consultations/${consultationId}/reports/${timestamp}_${sanitizedName}`;
};
