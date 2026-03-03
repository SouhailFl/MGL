@echo off
title MyGamingList — Production Build + Start
cd /d "%~dp0"
echo.
echo  Building production bundle...
call npm run build
echo.
echo  Starting production server on port 3000...
echo.
call npm run start
pause
