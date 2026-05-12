# SCOLIOSIS AI — Model M (Portable)

## โครงสร้างโฟลเดอร์

```
Scoliosis_Export_M/
├── predict.py          ← สคริปต์หลัก
├── run.bat             ← กด double-click เพื่อรัน (Windows)
├── requirements.txt    ← dependencies
├── model/
│   └── best.pt         ← ไฟล์โมเดล (ต้องวางเองก่อนใช้)
└── results/            ← ผลลัพธ์รูปภาพ (สร้างอัตโนมัติ)
```

---

## วิธีติดตั้ง (ครั้งแรก)

```bash
pip install -r requirements.txt
```

---

## วิธีใช้งาน

1. วางไฟล์โมเดล `best.pt` ไว้ในโฟลเดอร์ `model/`
2. **Double-click** `run.bat` หรือรันคำสั่ง:
   ```bash
   python predict.py
   ```
3. ลากรูปภาพมาวางในหน้าต่าง Terminal แล้วกด Enter
4. ผลลัพธ์จะถูกบันทึกใน `results/`

---

## สีกรอบ (Bounding Box)

| สี | ความรุนแรง |
|---|---|
| 🟢 เขียว | Normal |
| 🟡 เหลือง | Mild |
| 🟠 ส้ม | Moderate |
| 🔴 แดง | Severe |
