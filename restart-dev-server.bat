@echo off
echo Cleaning Next.js cache...
rmdir /s /q .next 2>nul
echo.
echo Cache cleared!
echo.
echo Starting development server...
npm run dev
