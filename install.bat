@echo off
title MyGamingList — Installer
echo.
echo  MyGamingList — context7 build
echo.

:: Navigate to the project folder (bat lives here)
cd /d "%~dp0"

:: Check Node
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found. Please install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)

echo [1/4] Installing npm dependencies...
call npm install

echo.
echo [2/4] Generating Prisma client...
call npx prisma generate

echo.
echo [3/4] Pushing schema to SQLite database...
call npx prisma db push

echo.
echo [4/4] Seeding default profiles...
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); async function seed() { await prisma.userProfile.upsert({ where: { username: 'floki' }, update: {}, create: { username: 'floki', theme: 'cyberpunk' } }); await prisma.userProfile.upsert({ where: { username: 'keitasu' }, update: {}, create: { username: 'keitasu', theme: 'midnight' } }); console.log('Profiles seeded.'); await prisma.$disconnect(); } seed().catch(console.error);"

echo.
echo ================================================
echo  Done! Run start-server.bat to launch.
echo  Then open: http://localhost:3000
echo ================================================
echo.
pause
