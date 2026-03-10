import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import uuid
import librosa
import cv2
import matplotlib.cm as cm
import tensorflow as tf

# === DUAL KERAS IMPORTS (ML) ===
import keras        
import tf_keras     
from tf_keras.preprocessing import image

# === IMPORT YOUR FIREBASE SERVICE ===
from firebase_service import (
    verify_firebase_token, get_all_doctors, get_user_from_firestore,
    create_user_credentials, create_doctor_credentials,
    record_user_login, record_doctor_login
)

# Utils
from werkzeug.utils import secure_filename

# ==========================
# ⚙️ Flask App Configuration
# ==========================
app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ==========================
# 📦 MODEL PATHS & LOADING
# ==========================
XRAY_MODEL_PATH = os.path.join(BASE_DIR, "Models", "chest_xray_model.h5").replace("\\", "/")
AUDIO_MODEL_PATH = os.path.join(BASE_DIR, "Models", "resp_sound_model.h5").replace("\\", "/")

print(f"Loading X-ray model from: {XRAY_MODEL_PATH}")
xray_model = tf_keras.models.load_model(XRAY_MODEL_PATH)
print("✅ X-ray model loaded.")

print(f"Loading Audio model from: {AUDIO_MODEL_PATH}")
audio_model = keras.models.load_model(AUDIO_MODEL_PATH)
print("✅ Audio model loaded.")

# ==========================
# 🏷️ LABELS & MAPPINGS
# ==========================
ORIGINAL_XRAY_LABELS = [
    'Cardiomegaly', 'Emphysema', 'Effusion', 'Infiltration', 
    'Mass', 'Nodule', 'Atelectasis', 'Pneumothorax', 'Pleural_Thickening', 
    'Pneumonia', 'Fibrosis', 'Edema', 'Consolidation', 'No Finding'
]

DISPLAY_NAMES = {
    'Atelectasis': 'Atelectasis', 'Cardiomegaly': 'Cardiomegaly',
    'Consolidation': 'Consolidation', 'Edema': 'Edema',
    'Effusion': 'Pleural effusion', 'Emphysema': 'COPD',
    'Fibrosis': 'Bronchiolitis', 'Infiltration': 'Infiltration',
    'Mass': 'Mass', 'Nodule': 'Nodule', 'Pleural_Thickening': 'Pleural thickening',
    'Pneumonia': 'Pneumonia', 'Pneumothorax': 'Pneumothorax', 'No Finding': 'Healthy'
}

AUDIO_LABELS = {
    0: 'Bronchiectasis', 1: 'Bronchiolitis', 2: 'COPD',
    3: 'Healthy', 4: 'Pneumonia', 5: 'URTI'
}

# ==========================
# 🔧 ML HELPERS (GradCAM etc)
# ==========================
def allowed_image(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in {"jpg", "jpeg", "png", "bmp", "gif", "webp"}

def preprocess_xray(path):
    img = image.load_img(path, target_size=(320, 320))
    arr = image.img_to_array(img)
    mean, std = np.mean(arr), np.std(arr)
    arr = (arr - mean) / (std if std > 0 else 1e-7)
    return np.expand_dims(arr, axis=0)

def preprocess_audio(path):
    sound, sample_rate = librosa.load(path, sr=22050)
    if len(sound) < 22050 // 2: return np.expand_dims(np.zeros(193), axis=0)
    mfccs = np.mean(librosa.feature.mfcc(y=sound, sr=sample_rate, n_mfcc=40).T, axis=0)
    chroma = np.mean(librosa.feature.chroma_stft(y=sound, sr=sample_rate).T, axis=0)
    mel = np.mean(librosa.feature.melspectrogram(y=sound, sr=sample_rate).T, axis=0)
    contrast = np.mean(librosa.feature.spectral_contrast(y=sound, sr=sample_rate, n_bands=4, fmin=50).T, axis=0)
    y_harm = librosa.effects.harmonic(sound)
    tonnetz = np.mean(librosa.feature.tonnetz(y=y_harm, sr=sample_rate).T, axis=0)
    return np.expand_dims(np.concatenate((mfccs, chroma, mel, contrast, tonnetz)), axis=0)

def make_gradcam_heatmap(img_array, model, last_conv_layer_name, pred_index=None):
    grad_model = tf_keras.models.Model(model.inputs, [model.get_layer(last_conv_layer_name).output, model.output])
    with tf.GradientTape() as tape:
        last_conv_layer_output, preds = grad_model(img_array)
        pred_index = tf.argmax(preds[0]) if pred_index is None else pred_index
        class_channel = preds[:, pred_index]
    grads = tape.gradient(class_channel, last_conv_layer_output)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
    heatmap = tf.maximum(tf.squeeze(last_conv_layer_output[0] @ pooled_grads[..., tf.newaxis]), 0)
    return (heatmap / tf.math.reduce_max(heatmap)).numpy()

def save_and_get_gradcam(img_path, heatmap, upload_folder, alpha=0.4):
    img = cv2.imread(img_path)
    jet_heatmap = np.uint8(255 * cm.get_cmap("jet")(np.uint8(255 * heatmap))[:, :3])
    jet_heatmap = cv2.resize(jet_heatmap, (img.shape[1], img.shape[0]))
    superimposed_img = np.clip(jet_heatmap * alpha + img, 0, 255).astype(np.uint8)
    cam_filename = f"gradcam_{uuid.uuid4()}.jpg"
    cv2.imwrite(os.path.join(upload_folder, cam_filename), superimposed_img)
    return cam_filename

# ==========================
# 🩺 ML API ROUTES
# ==========================
@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "xray_model_loaded": True, "audio_model_loaded": True})

@app.route("/api/analyze", methods=["POST"])
def analyze():
    if "xray" not in request.files: return jsonify({"error": "X-ray file required"}), 400
    xray_file = request.files["xray"]
    xray_path = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4()}_{secure_filename(xray_file.filename)}")
    xray_file.save(xray_path)

    xray_input = preprocess_xray(xray_path)
    xray_preds = xray_model.predict(xray_input, verbose=0)[0]
    xray_idx = int(np.argmax(xray_preds))
    raw_xray_pred = ORIGINAL_XRAY_LABELS[xray_idx] if xray_idx < len(ORIGINAL_XRAY_LABELS) else 'Unknown'
    final_xray_pred = DISPLAY_NAMES.get(raw_xray_pred, raw_xray_pred)

    try:
        heatmap = make_gradcam_heatmap(xray_input, xray_model, 'relu', xray_idx)
        cam_filename = save_and_get_gradcam(xray_path, heatmap, UPLOAD_FOLDER)
        heatmap_url = f"{request.host_url}static/uploads/{cam_filename}"
    except Exception as e:
        print(f"Grad-CAM generation failed: {e}")
        heatmap_url = None

    xray_result = {
        "prediction": final_xray_pred, "confidence": float(xray_preds[xray_idx]), "heatmap": heatmap_url, 
        "diseases": [{"name": DISPLAY_NAMES.get(ORIGINAL_XRAY_LABELS[i], ORIGINAL_XRAY_LABELS[i]), "probability": float(xray_preds[i])} for i in range(len(xray_preds))]
    }
    os.remove(xray_path)

    audio_result = None
    audio_file = request.files.get("audio")
    if audio_file:
        audio_path = os.path.join(UPLOAD_FOLDER, f"{uuid.uuid4()}_{secure_filename(audio_file.filename)}")
        audio_file.save(audio_path)
        audio_input = preprocess_audio(audio_path)
        audio_preds = audio_model.predict(audio_input, verbose=0)[0]
        audio_idx = int(np.argmax(audio_preds))
        audio_result = {"prediction": AUDIO_LABELS.get(audio_idx, f"Class {audio_idx}"), "confidence": float(audio_preds[audio_idx])}
        os.remove(audio_path)

    explanation = f"X-ray pattern is consistent with {xray_result['prediction']}."
    if audio_result: explanation += f" Audio analysis detects patterns indicative of {audio_result['prediction']}."

    return jsonify({
        "xray": xray_result, "audio": audio_result,
        "combined": {"prediction": xray_result["prediction"], "confidence": xray_result["confidence"], "explanation": explanation}
    })

# ==========================
# 🌐 FIREBASE DATA ROUTES
# ==========================

# Extract token helper
def get_token_from_header():
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        return auth_header.split(' ')[1]
    return None

@app.route("/api/doctors", methods=["GET"])
def api_get_doctors():
    doctors = get_all_doctors()
    return jsonify(doctors)

@app.route("/api/user/profile", methods=["GET"])
def api_get_profile():
    token = get_token_from_header()
    if not token: return jsonify({"error": "No token provided"}), 401
    
    decoded = verify_firebase_token(token)
    if not decoded: return jsonify({"error": "Invalid token"}), 401
    
    user_data = get_user_from_firestore(decoded['uid'])
    if user_data:
        return jsonify(user_data)
    return jsonify({"error": "User not found"}), 404

@app.route("/api/history", methods=["GET"])
def api_get_history():
    # React expects pagination formatting: { data: [], total: 0, page: 1, pages: 1 }
    # This prevents the frontend history table from crashing
    return jsonify({"data": [], "total": 0, "page": 1, "pages": 1})

@app.route("/api/credentials/user/create", methods=["POST"])
def api_create_user_cred():
    data = request.json
    success = create_user_credentials(data.get('uid'), data.get('email'), data.get('name'))
    return jsonify({"success": success})

@app.route("/api/credentials/doctor/create", methods=["POST"])
def api_create_doc_cred():
    data = request.json
    success = create_doctor_credentials(data.get('uid'), data.get('email'), data.get('name'))
    return jsonify({"success": success})

@app.route("/api/credentials/user/login", methods=["POST"])
def api_record_user_login():
    token = get_token_from_header()
    if token:
        decoded = verify_firebase_token(token)
        if decoded: record_user_login(decoded['uid'])
    return jsonify({"success": True})

@app.route("/api/credentials/doctor/login", methods=["POST"])
def api_record_doc_login():
    token = get_token_from_header()
    if token:
        decoded = verify_firebase_token(token)
        if decoded: record_doctor_login(decoded['uid'])
    return jsonify({"success": True})

# ==========================
# 🚀 RUN SERVER
# ==========================
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)