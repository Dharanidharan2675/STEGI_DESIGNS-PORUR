@echo off
title STEGI Designs & Construction - MERN Server
cls
echo ========================================================
echo   STEGI Designs & Construction - Starting MERN Stack
echo ========================================================
echo.
echo Starting backend server on Port 5000...
echo - Local PC Link     : http://localhost:5000
echo - Gateway Dashboard : http://localhost:5000/api/gateway/dashboard
echo - Mobile Link       : http://192.168.31.84:5000
echo.
echo (Make sure your mobile phone is connected to the same Wi-Fi)
echo.

cd /d "%~dp0server"
start http://localhost:5000
node index.js
pause
