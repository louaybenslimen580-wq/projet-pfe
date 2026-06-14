@echo off
title Starting All Services...

echo Starting Library System Backend (Port 5020)...
start "Library Backend" cmd /k "cd /d "%~dp0API b" && dotnet run --urls http://localhost:5020"

timeout /t 2 /nobreak > nul

echo Starting Monitoring Platform Backend (Port 5000)...
start "Monitoring Backend" cmd /k "cd /d "%~dp0API b\MonitoringPlatform\src\MonitoringPlatform.API" && dotnet run --urls http://localhost:5000"

timeout /t 2 /nobreak > nul

echo Starting Angular Frontend (Port 4200)...
start "Angular Frontend" cmd /k "cd /d "%~dp0frontend" && npm start"

echo All services are starting!
timeout /t 5 /nobreak > nul
