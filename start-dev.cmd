@echo off
cd /d "%~dp0"
echo Starting PRERNAVERSE on http://localhost:3001
call npm.cmd run dev
