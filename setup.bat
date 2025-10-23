@echo off
echo.
echo ========================================
echo   Statsig Conversion Event Simulator
echo ========================================
echo.

echo Step 1: Installing dependencies...
call npm install
if errorlevel 1 (
    echo Error: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Step 2: Running setup...
call npm run setup
if errorlevel 1 (
    echo Error: Setup failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Your Statsig project now has conversion events!
echo Check your Statsig console to see the data.
echo.
pause
