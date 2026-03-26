import io
import cv2
import base64
import numpy as np
import tensorflow as tf
from PIL import Image

# 1. Load Model at module level so it only loads once when the server starts
try:
    MODEL = tf.keras.models.load_model("model.h5")
    CLASS_NAMES = ["Normal", "Glaucoma"]
    print("AI Neural Engine: ONLINE")
except Exception as e:
    print(f"CRITICAL ERROR - Model Failed to Load: {e}")
    MODEL = None

def extract_vessels(img_array_uint8):
    """Enhances and extracts retinal blood vessels using OpenCV."""
    g_channel = img_array_uint8[:, :, 1]
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    enhanced = clahe.apply(g_channel)
    vessels = cv2.adaptiveThreshold(
        enhanced, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
        cv2.THRESH_BINARY_INV, 11, 2
    )
    vessels_color = cv2.cvtColor(vessels, cv2.COLOR_GRAY2BGR)
    vessels_color[:, :, 0] = 0
    vessels_color[:, :, 2] = 0
    return vessels_color

def image_to_base64(numpy_img):
    """Converts OpenCV numpy array to base64 string for frontend rendering."""
    _, buffer = cv2.imencode('.png', numpy_img)
    return base64.b64encode(buffer).decode('utf-8')

def process_and_predict(file_bytes: bytes):
    """Handles the entire pipeline: resizing, predicting, and vessel extraction."""
    if MODEL is None:
        raise RuntimeError("AI Model is not loaded.")

    # Convert bytes to PIL Image, then to array
    image = Image.open(io.BytesIO(file_bytes)).convert("RGB")
    img_resized = image.resize((256, 256))
    img_array = np.array(img_resized) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    
    # Run Prediction
    preds = MODEL.predict(img_array)
    
    if preds.shape[-1] == 1:
        score = float(preds[0][0])
        if score > 0.5:
            prediction = "Glaucoma"
            confidence = score
        else:
            prediction = "Normal"
            confidence = 1.0 - score
    else:
        score = float(np.max(preds[0]))
        prediction = CLASS_NAMES[np.argmax(preds[0])]
        confidence = score

    # Generate Vessel Image
    original_cv = np.array(image) 
    original_cv = cv2.cvtColor(original_cv, cv2.COLOR_RGB2BGR)
    vessels = extract_vessels(original_cv)
    vessel_b64 = image_to_base64(vessels)

    return prediction, confidence, vessel_b64