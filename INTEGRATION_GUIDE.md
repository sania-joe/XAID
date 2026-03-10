# Model Integration Guide

This guide explains how the trained model from `trail_3major` has been integrated into the X-AID project.

## What Was Done

### 1. Backend Integration
- Created a Flask backend in `X-AID/backend/`
- Copied the trained model `inceptionv3_finetuned.keras` from `trail_3major/backend/`
- Created `app.py` with API endpoints that match the frontend expectations
- The backend processes X-ray images and returns predictions in the format expected by the frontend

### 2. Frontend Updates
- Updated `App.js` to use the actual API instead of mock data
- Integrated with existing `apiService` for API calls
- Added proper error handling with toast notifications

### 3. API Endpoints
The backend provides two main endpoints:
- `/api/analyze/xray` - Analyze X-ray image only
- `/api/analyze` - Analyze X-ray with optional audio

Both endpoints accept FormData with the file key `xray` (and optionally `audio`).

## How to Run

### Backend
1. Navigate to the backend directory:
   ```bash
   cd X-AID/backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Start the Flask server:
   ```bash
   python app.py
   ```

   The server will run on `http://localhost:8000`

### Frontend
1. Navigate to the frontend directory:
   ```bash
   cd X-AID/Frontend
   ```

2. Install dependencies (if not already done):
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:3000` (or another port if 3000 is busy)

## Testing the Integration

1. Make sure both backend and frontend servers are running
2. Open the frontend in your browser
3. Navigate to the "Upload" section
4. Upload a chest X-ray image
5. Click "Analyze Medical Data"
6. The results should display with predictions from the trained model

## Model Details

The model (`inceptionv3_finetuned.keras`) is a fine-tuned InceptionV3 model that can classify chest X-rays into 5 categories:

1. **Normal** - No abnormalities detected
2. **Bacterial Pneumonia** - Bacterial pneumonia infection
3. **Tuberculosis** - Tuberculosis infection
4. **Corona Virus Disease** - COVID-19 infection
5. **Viral Pneumonia** - Viral pneumonia infection

## Response Format

The backend returns results in the following format:

```json
{
  "xray": {
    "prediction": "Normal",
    "confidence": 0.92,
    "diseases": [
      {"name": "Normal", "probability": 0.92},
      {"name": "Bacterial Pneumonia", "probability": 0.05},
      {"name": "Tuberculosis", "probability": 0.02},
      {"name": "Corona Virus Disease", "probability": 0.01},
      {"name": "Viral Pneumonia", "probability": 0.00}
    ],
    "heatmap": null
  },
  "audio": null,
  "combined": {
    "prediction": "Normal",
    "confidence": 0.92,
    "explanation": "X-ray analysis indicates normal lung condition..."
  }
}
```

## Troubleshooting

### Backend not starting
- Check that the model file `inceptionv3_finetuned.keras` exists in the backend directory
- Ensure all dependencies are installed: `pip install -r requirements.txt`
- Check that port 8000 is not already in use

### Frontend can't connect to backend
- Ensure the backend is running on `http://localhost:8000`
- Check the browser console for CORS errors (CORS is enabled in the backend)
- Verify the API base URL in the frontend configuration

### Model not loading
- Check the console output when starting the backend
- Ensure the model file is not corrupted
- Verify TensorFlow is installed correctly: `pip install tensorflow`

## Future Enhancements

- Audio analysis implementation
- Grad-CAM heatmap generation for explainable AI
- Authentication integration
- Database for storing analysis history
- Report generation and download


