@echo off
title StudyFlow - Smart Study Planner
echo ====================================================
echo Starting StudyFlow (Backend + Frontend)...
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo ====================================================
cd /d "%~dp0"
npm.cmd run dev
pause
