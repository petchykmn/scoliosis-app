@echo off
chcp 65001 >nul
echo.
echo =============================================
echo   SCOLIOSIS AI - Model M Backend API
echo =============================================
python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload
pause
