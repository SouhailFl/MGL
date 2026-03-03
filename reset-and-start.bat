@echo off
title MGL — Full Reset + Start
cd /d "%~dp0"

echo [1/3] Copying logos...
copy "Pics\MGL -  green.png"              "public\logos\mgl-green.png" /Y
copy "Pics\MGL - blue.png"                "public\logos\mgl-blue.png" /Y
copy "Pics\MGL - cyan.png"                "public\logos\mgl-cyan.png" /Y
copy "Pics\MGL - dark orange.png"         "public\logos\mgl-orange.png" /Y
copy "Pics\MGL - grey.png"                "public\logos\mgl-grey.png" /Y
copy "Pics\MGL - light yellow orange.png" "public\logos\mgl-gold.png" /Y
copy "Pics\MGL - purple.png"              "public\logos\mgl-purple.png" /Y
copy "Pics\MGL - red.png"                 "public\logos\mgl-red.png" /Y
copy "Pics\MGL - white.png"               "public\logos\mgl-white.png" /Y

echo [2/3] Clearing .next cache...
rmdir /s /q .next 2>nul

echo [3/3] Starting dev server...
call npm run dev
pause
