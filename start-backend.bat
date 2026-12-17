@echo off
cd /d "%~dp0backend"
if not exist ".venv\Scripts\python.exe" (
    python -m venv .venv
)
.\.venv\Scripts\python.exe -c "import fastapi, uvicorn, alembic" 2>nul
if errorlevel 1 (
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt
    if errorlevel 1 exit /b 1
)
.\.venv\Scripts\python.exe -c "from alembic.config import main; main()" upgrade head
if errorlevel 1 exit /b 1
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
