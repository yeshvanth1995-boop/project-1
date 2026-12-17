@echo off
where npm >nul 2>nul
if errorlevel 1 (
    if exist "C:\Program Files\nodejs\npm.cmd" (
        set "PATH=C:\Program Files\nodejs;%PATH%"
    )
)
cd /d "%~dp0frontend"
if not exist "node_modules" (
    call npm install
    if errorlevel 1 exit /b 1
)
call npm run dev
