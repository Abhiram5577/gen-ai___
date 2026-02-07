@echo off
echo ========================================
echo   Gen-AI Photo Management System
echo   Starting Frontend and Backend Servers
echo ========================================
echo.

REM Start Backend Server
echo [1/2] Starting Backend Server (Flask)...
start "Gen-AI Backend" cmd /k "cd /d %~dp0Backend && python app.py"
timeout /t 3 /nobreak >nul

REM Start Frontend Server
echo [2/2] Starting Frontend Server (Vite)...
start "Gen-AI Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================
echo   Both servers are starting...
echo ========================================
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:5173
echo ========================================
echo.
echo Press any key to close this window...
pause >nul
