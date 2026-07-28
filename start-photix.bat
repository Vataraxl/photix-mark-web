@echo off
cd /d "%~dp0"

echo ==========================================
echo   Photix Mark - Camera Watermark Generator
echo ==========================================
echo.
echo Starting local server...
echo.
echo   URL: http://localhost:4173
echo.
echo Press Ctrl+C to stop the server.
echo ==========================================
echo.

start http://localhost:4173

npx vite preview --port 4173

pause
