@echo off
title CONVERGE retro site
cd /d "%~dp0"
if not exist node_modules call npm install
call npm run dev -- --port 5180 --open
pause
