@echo off
cd c:\Users\sbpar\Desktop\swing_OCR
start "Backend Server" cmd /k "cd backend && venv\Scripts\python main.py"
start "Frontend Server" cmd /k "cd frontend && npm run dev"
exit
