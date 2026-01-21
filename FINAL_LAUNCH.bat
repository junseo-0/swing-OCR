@echo off
cd /d %~dp0

echo ===========================================
echo KILLING OLD PROCESSES...
echo ===========================================
taskkill /F /IM node.exe /T 2>nul
taskkill /F /IM python.exe /T 2>nul
taskkill /F /IM uvicorn.exe /T 2>nul

echo.
echo ===========================================
echo STARTING BACKEND...
echo ===========================================
start "Backend (FastAPI)" cmd /k "cd backend && venv\Scripts\python main.py || echo [ERROR] Backend failed. && pause"

echo.
echo ===========================================
echo STARTING FRONTEND...
echo ===========================================
:: Use vite directly to avoid npm overhead/issues
start "Frontend (Vite)" cmd /k "cd frontend && node_modules\.bin\vite --host || echo [ERROR] Frontend failed. && pause"

echo.
echo ===========================================
echo WAITING FOR SERVERS...
echo ===========================================
timeout /t 5 >nul

echo.
echo ===========================================
echo OPENING BROWSER...
echo ===========================================
start http://localhost:5173

echo.
echo ===========================================
echo DONE.
echo If the browser fails, check the two black windows for errors.
echo ===========================================
pause
exit
