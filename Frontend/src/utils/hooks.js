/**
 * Custom hooks for form validation and common operations
 */

import { useState, useCallback } from 'react';

/**
 * Hook for validating file uploads
 */
export const useFileValidation = (maxSize = 10 * 1024 * 1024, allowedTypes = ['application/pdf']) => {
  const [error, setError] = useState(null);

  const validateFile = useCallback((file) => {
    setError(null);

    if (!file) {
      setError('No file selected');
      return false;
    }

    // Check file type
    if (!allowedTypes.includes(file.type)) {
      setError(`File type not allowed. Allowed types: ${allowedTypes.join(', ')}`);
      return false;
    }

    // Check file size
    if (file.size > maxSize) {
      setError(`File size exceeds ${maxSize / (1024 * 1024)}MB limit`);
      return false;
    }

    return true;
  }, [maxSize, allowedTypes]);

  return { validateFile, error, setError };
};

/**
 * Hook for managing upload state
 */
export const useUploadState = () => {
  const [uploadingId, setUploadingId] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const startUpload = useCallback((id) => {
    setUploadingId(id);
    setUploadProgress(0);
  }, []);

  const updateProgress = useCallback((percentage) => {
    setUploadProgress(Math.round(percentage));
  }, []);

  const completeUpload = useCallback(() => {
    setUploadingId(null);
    setUploadProgress(0);
  }, []);

  return {
    uploadingId,
    uploadProgress,
    startUpload,
    updateProgress,
    completeUpload,
  };
};

/**
 * Hook for managing modal state
 */
export const useModalState = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedData, setSelectedData] = useState(null);

  const open = useCallback((data) => {
    setSelectedData(data);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setSelectedData(null);
    setIsOpen(false);
  }, []);

  return { isOpen, selectedData, open, close };
};

/**
 * Hook for form input validation
 */
export const useFormValidation = (initialValues, validate) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  }, []);

  const validateForm = useCallback(() => {
    const newErrors = validate(values);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [values, validate]);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateForm,
    resetForm,
    setValues,
  };
};
