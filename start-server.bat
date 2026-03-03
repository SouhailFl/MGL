@echo off
title MyGamingList — Dev Server
cd /d "%~dp0"
echo.
echo  Starting MyGamingList dev server...
echo  Open: http://localhost:3000
echo  ZeroTier peers can reach you at your ZeroTier IP on port 3000
echo.
call npm run dev
pause
