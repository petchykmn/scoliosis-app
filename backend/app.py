import base64
import os
from typing import Any, Dict, List, Optional

import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

# ======================================================
# SCOLIOSIS AI - Model M Backend API
# ใช้ไฟล์โมเดลเดิม backend/model/best.pt โดยไม่แก้ไข/แปลงโมเดล
# โค้ดวาดกรอบยึดตาม predict.py เดิมใน Scoliosis_Export_M
# ======================================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "best.pt")
CONF_THRESHOLD = float(os.getenv("CONF_THRESHOLD", "0.3"))
MODEL_NAME = "Scoliosis_Export_M"

SEVERITY_INFO: Dict[str, Dict[str, str]] = {
    "normal": {
        "criteria_range": "< 10°",
        "recommendation": "Normal (< 10 degrees): No significant scoliosis class was detected by the model. Maintain good posture and monitor if symptoms appear.",
    },
    "mild": {
        "criteria_range": "10° - 25°",
        "recommendation": "Mild (10-25 degrees): Mild scoliosis class detected. Regular monitoring and posture/strengthening exercise guidance are recommended.",
    },
    "moderate": {
        "criteria_range": "25° - 40°",
        "recommendation": "Moderate (25-40 degrees): Moderate scoliosis class detected. Consult a specialist for further evaluation and possible bracing options.",
    },
    "severe": {
        "criteria_range": "> 40°",
        "recommendation": "Severe (> 40 degrees): Severe scoliosis class detected. Please consult an orthopedic specialist promptly for clinical evaluation.",
    },
}

# สีกรอบตามไฟล์ predict.py เดิมของ Scoliosis_Export_M: BGR
BOX_COLORS_BGR = {
    "normal": (80, 200, 80),
    "mild": (0, 200, 255),
    "moderate": (0, 140, 255),
    "severe": (0, 0, 220),
    "unknown": (255, 255, 255),
}

app = FastAPI(
    title="Scoliosis AI Model M API",
    description="Backend API for the provided Scoliosis_Export_M YOLO model.",
    version="1.1.0",
)

allowed_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_model: Optional[YOLO] = None


def get_model() -> YOLO:
    """Load YOLO model once and reuse it. This does not alter the model file."""
    global _model
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")
    if _model is None:
        _model = YOLO(MODEL_PATH)
    return _model


def normalize_severity(class_name: str) -> str:
    name = class_name.lower()
    if "normal" in name:
        return "normal"
    if "mild" in name:
        return "mild"
    if "moderate" in name:
        return "moderate"
    if "severe" in name:
        return "severe"
    return "unknown"


def clamp_bbox(bbox: List[int], width: int, height: int) -> List[int]:
    x1, y1, x2, y2 = bbox
    x1 = max(0, min(x1, width - 1))
    x2 = max(0, min(x2, width - 1))
    y1 = max(0, min(y1, height - 1))
    y2 = max(0, min(y2, height - 1))
    return [x1, y1, x2, y2]


def draw_detection_like_original(img: np.ndarray, bbox: List[int], label_text: str, severity: str) -> np.ndarray:
    """Draw one best detection exactly in the style of the original predict.py."""
    annotated = img.copy()
    height, width = annotated.shape[:2]
    x1, y1, x2, y2 = clamp_bbox(bbox, width, height)
    color = BOX_COLORS_BGR.get(severity, BOX_COLORS_BGR["unknown"])

    # original predict.py uses thickness=2; keep this so the model output style is unchanged
    cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2, cv2.LINE_AA)

    text_y = max(20, y1 - 10)
    font_scale = 0.6
    (tw, th), _ = cv2.getTextSize(label_text, cv2.FONT_HERSHEY_SIMPLEX, font_scale, 1)
    cv2.rectangle(annotated, (x1, text_y - th - 5), (x1 + tw, text_y + 5), (0, 0, 0), -1)
    cv2.putText(
        annotated,
        label_text,
        (x1, text_y),
        cv2.FONT_HERSHEY_SIMPLEX,
        font_scale,
        (255, 255, 255),
        1,
        cv2.LINE_AA,
    )
    return annotated


def image_to_data_url(img: np.ndarray) -> str:
    ok, buffer = cv2.imencode(".jpg", img, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    if not ok:
        raise RuntimeError("Failed to encode image")
    encoded = base64.b64encode(buffer.tobytes()).decode("utf-8")
    return f"data:image/jpeg;base64,{encoded}"


def build_response_aliases(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Return both snake_case and camelCase names so old/new UI files both display correctly."""
    payload["className"] = payload.get("class_name", "")
    payload["raw_label"] = payload.get("class_name", "")
    payload["rawLabel"] = payload.get("class_name", "")
    payload["confidencePercent"] = payload.get("confidence_percent", 0)
    payload["criteriaRange"] = payload.get("criteria_range", "N/A")
    payload["estimated_degree_range"] = payload.get("criteria_range", "N/A")
    payload["estimatedDegreeRange"] = payload.get("criteria_range", "N/A")
    payload["annotatedImage"] = payload.get("annotated_image", "")
    payload["modelName"] = payload.get("model", MODEL_NAME)
    return payload


@app.get("/")
def root() -> Dict[str, Any]:
    return {
        "message": "Scoliosis AI Model M API is running",
        "model": MODEL_NAME,
        "model_path": MODEL_PATH,
        "conf_threshold": CONF_THRESHOLD,
    }


@app.get("/health")
def health() -> Dict[str, Any]:
    return {
        "ok": os.path.exists(MODEL_PATH),
        "model": MODEL_NAME,
        "model_file": "backend/model/best.pt",
        "conf_threshold": CONF_THRESHOLD,
    }


@app.post("/api/analyze")
async def analyze_image(file: UploadFile = File(...)) -> Dict[str, Any]:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload an image file.")

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    np_buffer = np.frombuffer(content, np.uint8)
    img = cv2.imdecode(np_buffer, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(status_code=400, detail="Could not read image. Please use JPG or PNG.")

    try:
        model = get_model()
        results = model(img, conf=CONF_THRESHOLD)
        result = results[0]
    except FileNotFoundError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Model inference failed: {exc}") from exc

    if result.boxes is None or len(result.boxes) == 0:
        payload = {
            "success": False,
            "model": MODEL_NAME,
            "message": "No detection found in the uploaded image.",
            "class_name": "No detection",
            "severity": "unknown",
            "confidence": 0,
            "confidence_percent": 0,
            "criteria_range": "N/A",
            "recommendation": "The model did not detect a target region/class. Please retake the photo following the guidelines and try again.",
            "bbox": None,
            "annotated_image": image_to_data_url(img),
            "note": "This API returns only the class predicted by the provided Model M. It does not calculate a new Cobb angle or modify the model.",
        }
        return build_response_aliases(payload)

    # เลือก detection ที่ confidence สูงสุดตาม predict.py เดิม
    best_idx = int(result.boxes.conf.argmax())
    box = result.boxes[best_idx]
    confidence = float(box.conf)
    cls_id = int(box.cls)
    class_name = str(result.names[cls_id])
    severity = normalize_severity(class_name)
    info = SEVERITY_INFO.get(
        severity,
        {
            "criteria_range": "N/A",
            "recommendation": "The model returned a class that is not in the standard severity list. Please review the model labels.",
        },
    )

    bbox = [int(v) for v in box.xyxy[0].cpu().numpy().tolist()]
    label_text = f" {class_name} ({confidence * 100:.1f}%) "
    annotated = draw_detection_like_original(img, bbox, label_text, severity)

    payload = {
        "success": True,
        "model": MODEL_NAME,
        "class_name": class_name,
        "severity": severity,
        "confidence": round(confidence, 4),
        "confidence_percent": round(confidence * 100, 1),
        "criteria_range": info["criteria_range"],
        "recommendation": info["recommendation"],
        "bbox": bbox,
        "annotated_image": image_to_data_url(annotated),
        "note": "This API returns only the class predicted by the provided Model M. It does not calculate a new Cobb angle or modify the model.",
    }
    return build_response_aliases(payload)
