@echo off
REM QA Automation Platform - Setup Script for Windows

echo.
echo ===================================
echo QA Automation Platform - Windows Setup
echo ===================================
echo.

REM Check if Docker is installed
echo Checking for Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Docker is not installed!
    echo Please install Docker Desktop: https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)

echo OK - Docker found
echo.

REM Check if docker-compose is installed
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Docker Compose is not installed!
    echo.
    pause
    exit /b 1
)

echo OK - Docker Compose found
echo.

REM Create .env file if it doesn't exist
if not exist "backend\.env" (
    echo Creating backend/.env...
    copy backend\.env.example backend\.env >nul
    echo OK - .env file created
) else (
    echo OK - .env file already exists
)

echo.
echo ===================================
echo API Keys Configuration
echo ===================================
echo.
echo You must add your API keys to: backend\.env
echo.
echo 1. Anthropic API Key:
echo    - Visit: https://console.anthropic.com
echo    - Create account and generate API key
echo    - Update ANTHROPIC_API_KEY in backend\.env
echo.
echo 2. GitHub Token:
echo    - Visit: https://github.com/settings/tokens
echo    - Generate token with 'repo' scope
echo    - Update GITHUB_TOKEN in backend\.env
echo.

pause /PROMPT "Press any key to open backend\.env in notepad..."

start notepad backend\.env

echo.
echo ===================================
echo Building Docker Images
echo ===================================
echo.

docker-compose build

if errorlevel 1 (
    echo.
    echo ERROR: Failed to build Docker images
    echo.
    pause
    exit /b 1
)

echo.
echo ===================================
echo Starting Services
echo ===================================
echo.

docker-compose up -d

if errorlevel 1 (
    echo.
    echo ERROR: Failed to start services
    echo.
    pause
    exit /b 1
)

echo.
timeout /t 5 /nobreak
echo.

echo ===================================
echo Setup Complete!
echo ===================================
echo.
echo Dashboard:  http://localhost:3000
echo API:        http://localhost:5000
echo Health:     http://localhost:5000/api/health
echo.
echo Next steps:
echo 1. Open http://localhost:3000 in your browser
echo 2. Click "New Feature"
echo 3. Enter a feature description
echo 4. Click "Generate and Run Tests"
echo.
pause
