@echo off
title CodeBridge Direct Run
echo ==========================================
echo Starting CodeBridge...
echo ==========================================

echo.
echo [1/2] Launching Frontend...
start "CodeBridge Frontend" cmd /k "npm run dev"

echo.
echo [2/2] Launching Backend...
echo (Switching to backend folder and running mvn...)
cd backend
start "CodeBridge Backend" cmd /k "mvn clean spring-boot:run"

echo.
echo ==========================================
echo If the windows opened, check them for status.
echo Frontend on :5173
echo Backend on :8080
echo ==========================================
pause
