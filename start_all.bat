@echo off
echo ===================================================
echo [1/4] Checking and Fixing Backend Dependencies...
echo ===================================================
cd backend
if not exist venv (
    echo Creating python virtual environment...
    python -m venv venv
)
echo Installing python requirements...
venv\Scripts\python -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend requirements.
    pause
    exit /b
)
cd ..

echo.
echo ===================================================
echo [2/4] Checking Frontend Dependencies...
echo ===================================================
cd frontend
if not exist node_modules (
    echo Installing npm packages...
    call npm install
)
cd ..

echo.
echo ===================================================
echo [3/4] Starting Servers...
echo ===================================================
echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && venv\Scripts\python main.py"

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo ===================================================
echo [4/4] Opening Browser...
echo ===================================================
echo Waiting for servers to initialize (5 seconds)...
timeout /t 5 >nul
start http://localhost:5173

echo.
echo ===================================================
echo DONE!
echo If the browser shows an error, wait a few more seconds and refresh.
echo Keep the two new black windows OPEN.
echo ===================================================
pause
