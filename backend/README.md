# X-AID Backend

Flask backend server for X-AID medical image analysis using the trained InceptionV3 model.

## Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Model File

Ensure the `inceptionv3_finetuned.keras` model file is in the backend directory. It should have been copied from the `trail_3major` project.

### 3. Run the Server

```bash
python app.py
```

The server will start on `http://localhost:8000`

## API Endpoints

### Health Check
- **GET** `/api/health`
- Returns server status and model loading state

### Analyze X-ray Only
- **POST** `/api/analyze/xray`
- FormData with key: `xray` (file)
- Returns analysis results for X-ray image

### Analyze Medical Data (X-ray + optional audio)
- **POST** `/api/analyze`
- FormData with keys:
  - `xray` (file, required)
  - `audio` (file, optional)
- Returns comprehensive analysis results

## Response Format

```json
{
  "xray": {
    "prediction": "Normal",
    "confidence": 0.92,
    "diseases": [
      {
        "name": "Normal",
        "probability": 0.92
      },
      {
        "name": "Bacterial Pneumonia",
        "probability": 0.05
      },
      ...
    ],
    "heatmap": null
  },
  "audio": null,
  "combined": {
    "prediction": "Normal",
    "confidence": 0.92,
    "explanation": "..."
  }
}
```

## Supported Image Formats

- PNG
- JPG/JPEG
- BMP
- TIFF
- GIF

## Model Classes

The model can classify X-ray images into 5 categories:
1. Normal
2. Bacterial Pneumonia
3. Tuberculosis
4. Corona Virus Disease
5. Viral Pneumonia

## Notes

- Audio analysis is not yet implemented (returns null)
- Grad-CAM heatmap generation is not yet implemented (returns null)
- Uploaded files are automatically cleaned up after processing


