@echo off
title CodeBridge Stopper
echo ==========================================
echo       STOPPING CODEBRIDGE STACK
echo ==========================================

echo Finding and terminating Frontend (Port 5173)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr LISTENING ^| findstr :5173') do (
    taskkill /F /PID %%a
)

echo Finding and terminating Backend (Port 8080)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr LISTENING ^| findstr :8080') do (
    taskkill /F /PID %%a
)

echo.
echo ------------------------------------------
echo Cleanup Complete. All Project ports closed.
echo ------------------------------------------
pause
