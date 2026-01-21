@echo off
cd c:\Users\sbpar\Desktop\swing_OCR

echo Launching Backend...
start "Backend Server" cmd /k "cd backend && venv\Scripts\python main.py || echo [ERROR] Backend crashed. && pause"

echo Launching Frontend...
start "Frontend Server" cmd /k "cd frontend && npm run dev || echo [ERROR] Frontend crashed. && pause"

echo Done. Check the new windows.
pause
exit
