# Scoliosis AI Analyzer — GitHub Ready

โปรเจกต์นี้รวม 2 ส่วนเข้าด้วยกันแล้ว

1. `frontend/` = UI/UX จากไฟล์ `AI Spinal Alignment App.zip`
2. `backend/` = API สำหรับรันโมเดล `Scoliosis_Export_M` จากไฟล์ที่ส่งมาเท่านั้น

> สำคัญ: ไฟล์โมเดล `backend/model/best.pt` ถูกคัดลอกมาจาก `Scoliosis_Export_M/model/best.pt` โดยตรง ไม่มีการแก้ไข ไม่มีการ train ใหม่ และไม่มีการแปลงโมเดล

## หลักฐานว่าโมเดลไม่ได้ถูกแก้ไข

ไฟล์ checksum อยู่ที่:

```text
backend/MODEL_SHA256.txt
```

ค่า SHA256 ของโมเดลในโปรเจกต์นี้:

```text
9c6e47340ae265206b46369798f97255817d2c33fa83f4f220acba2e59df03e9  backend/model/best.pt
```

## โครงสร้างโปรเจกต์

```text
scoliosis_github_ready/
├── backend/
│   ├── app.py                    # FastAPI backend เชื่อมกับโมเดล
│   ├── run_server.py             # รัน backend แบบ Python
│   ├── requirements.txt          # Python dependencies
│   ├── model/
│   │   └── best.pt               # โมเดลเดิมจาก Scoliosis_Export_M
│   ├── original_predict.py       # predict.py เดิม เก็บไว้เป็นหลักฐาน/reference
│   ├── ORIGINAL_MODEL_README.md  # README เดิมของโมเดล
│   └── MODEL_SHA256.txt          # checksum ของโมเดล
├── frontend/
│   ├── src/app/components/       # UI/UX เดิม + แก้ให้เรียก backend จริง
│   ├── src/app/api.ts            # ฟังก์ชันเรียก API
│   ├── package.json
│   └── .env.example
├── run_backend_windows.bat
├── run_frontend_windows.bat
├── run_backend_mac_linux.sh
├── run_frontend_mac_linux.sh
├── .gitignore
└── README.md
```

## สิ่งที่ Backend คืนค่า

โมเดล `Scoliosis_Export_M` ที่ส่งมาเป็น YOLO model ที่ทำนายคลาส เช่น `Normal`, `Mild`, `Moderate`, `Severe` พร้อมค่า confidence และ bounding box

ดังนั้นระบบนี้จะแสดง:

- คลาสที่โมเดลทำนาย
- confidence ของโมเดล
- ภาพที่วาดกรอบ/label จากโมเดล
- ช่วงเกณฑ์ Cobb angle ตามคลาส เช่น `Normal < 10°`, `Mild 10° - 25°`, `Moderate 25° - 40°`, `Severe > 40°`

ระบบนี้ **ไม่สร้างค่า Cobb angle ปลอม** เพราะโมเดลที่ส่งมาไม่ได้คืนค่าองศา Cobb เป็นตัวเลขโดยตรง

---

# วิธีรันแบบละเอียดบน Windows / VS Code

## 1) แตก ZIP และเปิดใน VS Code

1. แตกไฟล์ ZIP โปรเจกต์นี้
2. เปิด VS Code
3. กด `File > Open Folder...`
4. เลือกโฟลเดอร์ `scoliosis_github_ready`

## 2) เปิด Terminal ใน VS Code

ใน VS Code กดเมนูด้านบน:

```text
Terminal > New Terminal
```

หรือกดคีย์ลัด:

```text
Ctrl + `
```

ปุ่ม ` อยู่ใต้ปุ่ม Esc บนคีย์บอร์ดหลายรุ่น

---

# วิธีรัน Backend

ต้องเปิด Terminal หนึ่งอันสำหรับ Backend

## วิธีเร็วที่สุดบน Windows

ดับเบิลคลิกไฟล์นี้:

```text
run_backend_windows.bat
```

หรือรันใน Terminal:

```bash
run_backend_windows.bat
```

## วิธีรันเองทีละคำสั่งบน Windows

```bash
cd backend
python -m venv venv
venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload
```

ถ้าสำเร็จจะเห็นประมาณนี้:

```text
Uvicorn running on http://127.0.0.1:8000
```

ทดสอบ Backend โดยเปิดเบราว์เซอร์ไปที่:

```text
http://127.0.0.1:8000/health
```

ถ้าขึ้น `ok: true` แปลว่า Backend เห็นไฟล์โมเดลแล้ว

---

# วิธีรัน Frontend

ต้องเปิด Terminal อีกอันสำหรับ Frontend ห้ามปิด Terminal ของ Backend

## วิธีเร็วที่สุดบน Windows

ดับเบิลคลิกไฟล์นี้:

```text
run_frontend_windows.bat
```

หรือรันใน Terminal:

```bash
run_frontend_windows.bat
```

## วิธีรันเองทีละคำสั่ง

```bash
cd frontend
npm install
npm run dev
```

ถ้าสำเร็จจะเห็นลิงก์ประมาณนี้:

```text
http://localhost:5173/
```

ให้กดเปิดลิงก์นี้ แล้วลองอัปโหลดภาพหลังเพื่อวิเคราะห์

---

# วิธีใช้งานแอป

1. เปิด Backend ที่ `http://127.0.0.1:8000`
2. เปิด Frontend ที่ `http://localhost:5173`
3. กด Start Screening Flow
4. อ่านคำแนะนำการถ่ายภาพ
5. อัปโหลดรูปภาพด้านหลัง
6. กด Analyze Spinal Alignment
7. ระบบจะส่งรูปไปที่ Backend แล้ว Backend จะรันโมเดล `backend/model/best.pt`
8. หน้าผลลัพธ์จะแสดงคลาส ความมั่นใจ และภาพที่วาดกรอบจากโมเดล

---

# API ที่ใช้

## Health check

```http
GET http://127.0.0.1:8000/health
```

## Analyze image

```http
POST http://127.0.0.1:8000/api/analyze
Content-Type: multipart/form-data
field: file
```

ตัวอย่าง response:

```json
{
  "success": true,
  "model": "Scoliosis_Export_M",
  "class_name": "Mild",
  "severity": "mild",
  "confidence": 0.9123,
  "confidence_percent": 91.2,
  "criteria_range": "10° - 25°",
  "recommendation": "Mild (10-25 degrees): Mild scoliosis class detected...",
  "bbox": [10, 20, 300, 500],
  "annotated_image": "data:image/jpeg;base64,..."
}
```

---

# วิธีอัปโหลดขึ้น GitHub แบบละเอียด

## 1) สร้าง Repository บน GitHub

1. เข้า GitHub
2. กด `New repository`
3. ตั้งชื่อ เช่น

```text
scoliosis-ai-analyzer
```

4. เลือก Public หรือ Private ตามต้องการ
5. อย่าเพิ่งติ๊ก Add README เพราะโปรเจกต์นี้มี README แล้ว
6. กด `Create repository`

## 2) เปิด Terminal ที่โฟลเดอร์โปรเจกต์

ใน VS Code ต้องอยู่ที่โฟลเดอร์ `scoliosis_github_ready`

ตรวจสอบด้วยคำสั่ง:

```bash
pwd
```

หรือบน Windows:

```bash
cd
```

## 3) เริ่ม Git และ commit

```bash
git init
git add .
git commit -m "Initial commit: combine Scoliosis Model M backend with AI Spinal Alignment UI"
```

## 4) เชื่อมกับ GitHub repo

ให้คัดลอก URL repo ของตัวเองจาก GitHub แล้วใช้คำสั่งนี้ โดยเปลี่ยน URL เป็นของตัวเอง:

```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/scoliosis-ai-analyzer.git
git push -u origin main
```

## หมายเหตุเรื่องไฟล์โมเดลบน GitHub

ไฟล์ `backend/model/best.pt` มีขนาดประมาณ 51 MB ซึ่งยังต่ำกว่าขีดจำกัดไฟล์เดี่ยว 100 MB ของ GitHub แต่ GitHub อาจเตือนว่าไฟล์ใหญ่ หาก push ได้ปกติ ไม่ต้องทำอะไรเพิ่ม

ถ้า GitHub ไม่ยอมให้ push หรือทีมต้องการจัดการไฟล์โมเดลให้ถูกหลักมากขึ้น ให้ใช้ Git LFS โดยไม่เปลี่ยนไฟล์โมเดล:

```bash
git lfs install
git lfs track "*.pt"
git add .gitattributes backend/model/best.pt
git commit -m "Track model file with Git LFS"
git push
```

---

# จุดที่แก้จาก UI เดิม

ไฟล์ที่เชื่อม UI กับ Backend จริงคือ:

```text
frontend/src/app/api.ts
frontend/src/app/components/Upload.tsx
frontend/src/app/components/Analysis.tsx
frontend/src/app/components/Layout.tsx
```

ของเดิมใน UI ใช้ mock/random result แต่เวอร์ชันนี้เปลี่ยนให้ส่งรูปจริงไปที่:

```text
POST http://127.0.0.1:8000/api/analyze
```

แล้วเอาผลจากโมเดลจริงมาแสดง

---

# การแก้ปัญหาที่พบบ่อย

## เปิดเว็บแล้วกด Analyze แล้วขึ้น Backend error

ตรวจสอบว่า Backend ยังรันอยู่หรือไม่ เปิดเบราว์เซอร์ไปที่:

```text
http://127.0.0.1:8000/health
```

ถ้าเปิดไม่ได้ ให้กลับไปรัน Backend ใหม่

## ขึ้นว่าไม่พบโมเดล

ตรวจสอบว่ามีไฟล์นี้อยู่จริง:

```text
backend/model/best.pt
```

ห้ามเปลี่ยนชื่อไฟล์ ถ้าจะเปลี่ยนต้องแก้ `MODEL_PATH` ใน `backend/app.py` แต่ไม่แนะนำ

## npm install ไม่ได้

ตรวจสอบว่าติดตั้ง Node.js แล้ว:

```bash
node -v
npm -v
```

ถ้าไม่ขึ้นเวอร์ชัน ให้ติดตั้ง Node.js ก่อน

## pip install ultralytics ช้า หรือ error

ให้ลองอัปเกรด pip ก่อน:

```bash
python -m pip install --upgrade pip
pip install -r backend/requirements.txt
```

ถ้าใช้ Python หลายเวอร์ชัน ให้ลองใช้:

```bash
py -m pip install -r backend/requirements.txt
```

---

# Medical disclaimer

ระบบนี้เป็นเครื่องมือคัดกรองเบื้องต้นจากโมเดล AI เท่านั้น ไม่ใช่การวินิจฉัยทางการแพทย์ และไม่สามารถแทนการตรวจโดยแพทย์หรือการวัด Cobb angle จาก X-ray ได้


## Fixed version note

This fixed package displays the backend annotated image returned by `/api/analyze` on the Analysis page. The backend keeps the original `backend/model/best.pt` file unchanged and draws the bounding box in the same style as the original `Scoliosis_Export_M/predict.py`. It also returns both `snake_case` and `camelCase` response fields so the UI can display the raw label, confidence, and estimated degree range correctly.
# scoliosis-combined
