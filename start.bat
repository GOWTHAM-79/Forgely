@echo off
cls
echo ======================================================================
echo                       FORGELY - AI 3D CAD STUDIO                     
echo               Next-Gen Parametric Assembly Generation                 
echo ======================================================================
echo.

echo [1/2] Starting Backend Server (Node.js / Express / Socket.io / AI)...
start "Forgely - Backend Server" cmd /c "cd server && npm run dev"

echo [2/2] Starting Frontend Client (React 19 / Three.js / Vite)...
start "Forgely - Frontend Studio" cmd /c "cd client && npm run dev"

echo.
echo ======================================================================
echo  Both services are initializing in separate background windows.
echo  Once ready, open your presentation browser:
echo.
echo  👉 URL: http://localhost:5173
echo ======================================================================
echo.
pause
