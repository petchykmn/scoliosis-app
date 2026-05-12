import os
import requests
from PIL import Image
from io import BytesIO
from ultralytics import YOLO
import cv2
import numpy as np

# ==========================================
# AUTO-CONFIG: โมเดลอยู่ในโฟลเดอร์ 'model' ข้างๆ ไฟล์นี้
# ==========================================
BASE_DIR      = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH    = os.path.join(BASE_DIR, 'model', 'best.pt')
CONF_THRESHOLD = 0.3
# ==========================================

def run_inference(source):
    if not os.path.exists(MODEL_PATH):
        print(f"❌ ไม่พบโมเดลที่: {MODEL_PATH}")
        print("   ตรวจสอบว่ามีโฟลเดอร์ 'model' และไฟล์ 'best.pt' อยู่ในโฟลเดอร์นี้")
        return

    model = YOLO(MODEL_PATH)

    try:
        clean_source = source.strip('"').strip("'")

        if clean_source.startswith(('http://', 'https://')):
            response = requests.get(clean_source, timeout=10)
            img_pil  = Image.open(BytesIO(response.content)).convert('RGB')
            img      = cv2.cvtColor(np.array(img_pil), cv2.COLOR_RGB2BGR)
            img_name = "web_image.jpg"
        else:
            if not os.path.exists(clean_source):
                print(f"❌ ไม่พบไฟล์: {clean_source}")
                return
            img      = cv2.imread(clean_source)
            img_name = os.path.basename(clean_source)

        # Run AI
        results = model(img, conf=CONF_THRESHOLD)
        result  = results[0]

        if not result.boxes or len(result.boxes) == 0:
            print("⚠️ ไม่พบคนในภาพ")
            return

        # เลือก detection ที่ confidence สูงสุด
        best_idx = result.boxes.conf.argmax()
        box      = result.boxes[best_idx]
        conf_val = float(box.conf)

        cls_id     = int(box.cls)
        name       = result.names[cls_id]
        label_text = f" {name} ({conf_val * 100:.1f}%) "

        x1, y1, x2, y2 = map(int, box.xyxy[0].cpu().numpy())

        # สีกรอบตาม class (BGR)
        name_lower = name.lower()
        if 'normal' in name_lower:
            color = (80, 200, 80)     # เขียว
        elif 'mild' in name_lower:
            color = (0, 200, 255)     # เหลือง
        elif 'moderate' in name_lower:
            color = (0, 140, 255)     # ส้ม
        else:
            color = (0, 0, 220)       # แดง (severe)

        # วาดกรอบ
        cv2.rectangle(img, (x1, y1), (x2, y2), color, 2, cv2.LINE_AA)

        # วาด label
        text_y = max(20, y1 - 10)
        font_scale = 0.6
        (tw, th), _ = cv2.getTextSize(label_text, cv2.FONT_HERSHEY_SIMPLEX, font_scale, 1)
        cv2.rectangle(img, (x1, text_y - th - 5), (x1 + tw, text_y + 5), (0, 0, 0), -1)
        cv2.putText(img, label_text, (x1, text_y), cv2.FONT_HERSHEY_SIMPLEX, font_scale, (255, 255, 255), 1, cv2.LINE_AA)

        # บันทึกผล
        output_dir = os.path.join(BASE_DIR, 'results')
        os.makedirs(output_dir, exist_ok=True)
        save_path = os.path.join(output_dir, f"result_{img_name}")
        cv2.imwrite(save_path, img)

        print(f"\n✅ ผล: {name}  ({conf_val * 100:.1f}%)")
        print(f"   บันทึกไว้ที่: {save_path}")

    except Exception as e:
        print(f"❌ เกิดข้อผิดพลาด: {e}")

if __name__ == "__main__":
    print("\n" + "="*50)
    print("  SCOLIOSIS AI  |  Model M  |  Ready to Use")
    print("="*50)
    print("  Normal=เขียว | Mild=เหลือง | Moderate=ส้ม | Severe=แดง")
    print("="*50)

    while True:
        path = input("\n📥 ลากรูปภาพมาวางที่นี่ (พิมพ์ 'q' เพื่อออก): ").strip()
        if path.lower() == 'q':
            break
        if not path:
            continue
        run_inference(path)

    print("\n👋 ออกจากโปรแกรมแล้ว")
