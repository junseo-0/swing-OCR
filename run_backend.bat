@echo off
cd backend
if exist venv\Scripts\python.exe (
    venv\Scripts\python main.py
) else (
    echo venv not found, using global python
    python main.py
)
pause
