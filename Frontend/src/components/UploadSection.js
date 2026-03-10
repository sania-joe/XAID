import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import Webcam from 'react-webcam';
import { 
  Upload, 
  Camera, 
  Mic,
  Square,
  X, 
  FileImage, 
  FileAudio,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import ProgressBar from './ProgressBar';

const UploadSection = ({ onAnalysis }) => {
  const [uploadedFiles, setUploadedFiles] = useState({
    xray: null,
    audio: null
  });
  const [showWebcam, setShowWebcam] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const mediaStreamRef = useRef(null);

  const canRecordAudio = useMemo(() => {
    return typeof window !== 'undefined' && !!navigator?.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  }, []);

  // X-ray dropzone
  const onXrayDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setUploadedFiles(prev => ({
          ...prev,
          xray: {
            file,
            preview: URL.createObjectURL(file)
          }
        }));
        toast.success('X-ray image uploaded successfully!');
      } else {
        toast.error('Please upload an image file for X-ray.');
      }
    }
  }, []);

  const { getRootProps: getXrayRootProps, getInputProps: getXrayInputProps, isDragActive: isXrayDragActive } = useDropzone({
    onDrop: onXrayDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.bmp', '.tiff']
    },
    maxFiles: 1
  });

  // Audio dropzone
  const onAudioDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.type.startsWith('audio/')) {
        setUploadedFiles(prev => ({
          ...prev,
          audio: {
            file,
            preview: URL.createObjectURL(file)
          }
        }));
        toast.success('Audio file uploaded successfully!');
      } else {
        toast.error('Please upload an audio file.');
      }
    }
  }, []);

  const { getRootProps: getAudioRootProps, getInputProps: getAudioInputProps, isDragActive: isAudioDragActive } = useDropzone({
    onDrop: onAudioDrop,
    accept: {
      'audio/*': ['.wav', '.mp3', '.m4a', '.aac']
    },
    maxFiles: 1
  });

  // Webcam capture
  const webcamRef = useRef(null);
  const capturePhoto = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      // Convert base64 to blob
      fetch(imageSrc)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], 'captured-xray.jpg', { type: 'image/jpeg' });
          setUploadedFiles(prev => ({
            ...prev,
            xray: {
              file,
              preview: imageSrc
            }
          }));
          setShowWebcam(false);
          toast.success('X-ray captured successfully!');
        });
    }
  }, []);

  // Audio recording (MediaRecorder)
  const addAudioElement = useCallback((blob) => {
    const url = URL.createObjectURL(blob);
    const file = new File([blob], 'recorded-breathing.wav', { type: 'audio/wav' });
    setUploadedFiles(prev => ({
      ...prev,
      audio: {
        file,
        preview: url
      }
    }));
    toast.success('Breathing audio recorded successfully!');
  }, []);

  const stopAudioRecording = useCallback(async () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const startAudioRecording = useCallback(async () => {
    if (!canRecordAudio) {
      toast.error('Audio recording is not supported in this browser.');
      return;
    }
    try {
      // Request mic permission
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: true,
          echoCancellation: true,
        }
      });
      mediaStreamRef.current = stream;

      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        try {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
          if (blob.size > 0) {
            addAudioElement(blob);
          } else {
            toast.error('No audio captured. Please try again.');
          }
        } finally {
          // Stop tracks
          if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(t => t.stop());
            mediaStreamRef.current = null;
          }
          mediaRecorderRef.current = null;
          audioChunksRef.current = [];
          setIsRecordingAudio(false);
        }
      };

      recorder.start();
      setIsRecordingAudio(true);
    } catch (error) {
      console.error('Failed to start audio recording:', error);
      toast.error('Failed to access microphone. Please allow mic permissions.');
      setIsRecordingAudio(false);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
        mediaStreamRef.current = null;
      }
      mediaRecorderRef.current = null;
      audioChunksRef.current = [];
    }
  }, [addAudioElement, canRecordAudio]);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch (e) {
        // ignore
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
        mediaStreamRef.current = null;
      }
    };
  }, []);

  const removeFile = (type) => {
    setUploadedFiles(prev => {
      if (prev[type]?.preview) {
        URL.revokeObjectURL(prev[type].preview);
      }
      return {
        ...prev,
        [type]: null
      };
    });
  };

  const validateFiles = () => {
    const errors = {};
    
    if (!uploadedFiles.xray) {
      errors.xray = 'X-ray image is required';
    } else {
      // Check file size (max 10MB)
      if (uploadedFiles.xray.file.size > 10 * 1024 * 1024) {
        errors.xray = 'X-ray file size must be less than 10MB';
      }
    }
    
    if (uploadedFiles.audio) {
      // Check audio file size (max 50MB)
      if (uploadedFiles.audio.file.size > 50 * 1024 * 1024) {
        errors.audio = 'Audio file size must be less than 50MB';
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAnalysis = async () => {
    if (!validateFiles()) {
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Call the analysis function
      await onAnalysis(uploadedFiles);
      
      setUploadProgress(100);
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 1000);
      
    } catch (error) {
      console.error('Analysis failed:', error);
      toast.error('Analysis failed. Please try again.');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-4">Upload Medical Data</h2>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Upload a chest X-ray image (required) and optionally provide a breathing audio recording for comprehensive analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* X-ray Upload Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="medical-card"
        >
          <div className="flex items-center mb-6">
            <FileImage className="w-6 h-6 text-primary-600 mr-3" />
            <h3 className="text-xl font-semibold">Chest X-Ray Image</h3>
            <span className="ml-2 px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full">Required</span>
          </div>

          {uploadedFiles.xray ? (
            <div className="relative">
              <img
                src={uploadedFiles.xray.preview}
                alt="Uploaded X-ray"
                className="w-full h-64 object-contain rounded-lg border border-slate-200"
              />
              <button
                onClick={() => removeFile('xray')}
                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dropzone */}
              <div
                {...getXrayRootProps()}
                className={`upload-zone ${isXrayDragActive ? 'active' : ''}`}
              >
                <input {...getXrayInputProps()} />
                <Upload className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                <p className="text-lg font-medium mb-2">
                  {isXrayDragActive ? 'Drop the X-ray here' : 'Drag & drop X-ray image'}
                </p>
                <p className="text-slate-500 text-sm">or click to browse files</p>
                <p className="text-xs text-slate-400 mt-2">Supports: JPG, PNG, BMP, TIFF</p>
              </div>

              {/* Webcam Capture */}
              <div className="text-center">
                <p className="text-slate-500 mb-3">or</p>
                <button
                  onClick={() => setShowWebcam(!showWebcam)}
                  className="btn-secondary flex items-center justify-center mx-auto"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Capture with Camera
                </button>
              </div>

              {showWebcam && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 p-4 bg-slate-50 rounded-lg"
                >
                  <Webcam
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full rounded-lg mb-4"
                  />
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={capturePhoto}
                      className="btn-primary"
                    >
                      Capture X-ray
                    </button>
                    <button
                      onClick={() => setShowWebcam(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>

        {/* Audio Upload Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="medical-card"
        >
          <div className="flex items-center mb-6">
            <FileAudio className="w-6 h-6 text-medical-600 mr-3" />
            <h3 className="text-xl font-semibold">Breathing Audio</h3>
            <span className="ml-2 px-2 py-1 bg-medical-100 text-medical-700 text-xs rounded-full">Optional</span>
          </div>

          {uploadedFiles.audio ? (
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Recorded Audio</span>
                  <button
                    onClick={() => removeFile('audio')}
                    className="p-1 text-red-500 hover:text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <audio controls className="w-full">
                  <source src={uploadedFiles.audio.preview} type="audio/wav" />
                  Your browser does not support the audio element.
                </audio>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dropzone */}
              <div
                {...getAudioRootProps()}
                className={`upload-zone ${isAudioDragActive ? 'active' : ''}`}
              >
                <input {...getAudioInputProps()} />
                <Upload className="w-12 h-12 text-medical-400 mx-auto mb-4" />
                <p className="text-lg font-medium mb-2">
                  {isAudioDragActive ? 'Drop the audio here' : 'Drag & drop audio file'}
                </p>
                <p className="text-slate-500 text-sm">or click to browse files</p>
                <p className="text-xs text-slate-400 mt-2">Supports: WAV, MP3, M4A, AAC</p>
              </div>

              {/* Audio Recorder */}
              <div className="text-center">
                <p className="text-slate-500 mb-3">or</p>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 mb-3">Record breathing audio</p>
                  {!canRecordAudio ? (
                    <p className="text-sm text-slate-500">
                      Audio recording is not supported in this browser. You can still upload an audio file above.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {!isRecordingAudio ? (
                        <button
                          type="button"
                          onClick={startAudioRecording}
                          className="btn-primary w-full flex items-center justify-center"
                        >
                          <Mic className="w-5 h-5 mr-2" />
                          Start Recording
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopAudioRecording}
                          className="btn-secondary w-full flex items-center justify-center"
                        >
                          <Square className="w-5 h-5 mr-2" />
                          Stop Recording
                        </button>
                      )}
                      {isRecordingAudio && (
                        <p className="text-xs text-slate-500">
                          Recording… click Stop when done.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

              {/* Validation Errors */}
        {Object.keys(validationErrors).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            {Object.entries(validationErrors).map(([field, error]) => (
              <div key={field} className="flex items-center space-x-2 text-red-600 mb-2">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">{error}</span>
              </div>
            ))}
          </motion.div>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            <ProgressBar 
              progress={uploadProgress} 
              label="Uploading and analyzing..." 
              status={uploadProgress < 100 ? 'uploading' : 'completed'}
            />
          </motion.div>
        )}

        {/* Analysis Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-8"
        >
          <button
            onClick={handleAnalysis}
            disabled={!uploadedFiles.xray || isUploading}
            className={`btn-primary text-lg px-8 py-4 ${
              !uploadedFiles.xray || isUploading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isUploading ? 'Analyzing...' : 'Analyze Medical Data'}
          </button>
          {!uploadedFiles.xray && !isUploading && (
            <p className="text-sm text-slate-500 mt-2">
              Please upload a chest X-ray image to proceed
            </p>
          )}
        </motion.div>
    </div>
  );
};

export default UploadSection; 