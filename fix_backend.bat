@echo off
echo Installing Backend Dependencies...
cd backend
if exist venv\Scripts\python.exe (
    venv\Scripts\python -m pip install -r requirements.txt
    echo.
    echo Dependencies installed successfully (or already present).
) else (
    echo Virtual environment not found! Creating one...
    python -m venv venv
    venv\Scripts\python -m pip install -r requirements.txt
)
echo.
echo You can now close this window and run 'run_backend.bat' again.
pause
