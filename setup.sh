#!/bin/bash

# QA Automation Platform - Setup Script
# This script sets up the entire platform with one command

set -e  # Exit on error

echo "🚀 QA Automation Platform - Setup Script"
echo "========================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if Docker is installed
echo "Checking prerequisites..."

if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed${NC}"
    echo "Please install Docker Desktop: https://www.docker.com/products/docker-desktop"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed${NC}"
    echo "Please install Docker Compose"
    exit 1
fi

echo -e "${GREEN}✅ Docker and Docker Compose found${NC}"
echo ""

# Check if .env exists
if [ -f "backend/.env" ]; then
    echo -e "${YELLOW}⚠️  backend/.env already exists${NC}"
    read -p "Do you want to overwrite it? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        cp backend/.env.example backend/.env
        echo -e "${GREEN}✅ .env file reset${NC}"
    fi
else
    cp backend/.env.example backend/.env
    echo -e "${GREEN}✅ .env file created${NC}"
fi

echo ""
echo -e "${BLUE}🔑 API Keys Configuration${NC}"
echo "================================"
echo ""
echo "You need to add your API keys to backend/.env"
echo ""
echo "1. Anthropic API Key:"
echo "   - Visit: https://console.anthropic.com"
echo "   - Create account and generate API key"
echo "   - Format: sk-ant-xxxxxxxxxx"
echo ""
echo "2. GitHub Token:"
echo "   - Visit: https://github.com/settings/tokens"
echo "   - Generate new token (select 'repo' scope)"
echo "   - Format: ghp_xxxxxxxxxxxxxx"
echo ""

read -p "Do you have your API keys ready? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Opening backend/.env in editor..."
    if command -v nano &> /dev/null; then
        nano backend/.env
    elif command -v vi &> /dev/null; then
        vi backend/.env
    else
        echo -e "${YELLOW}⚠️  Please edit backend/.env manually and add your API keys${NC}"
        echo "File location: backend/.env"
    fi
fi

echo ""
echo -e "${BLUE}🐳 Building Docker Containers${NC}"
echo "================================"
echo ""

# Build Docker images
docker-compose build

echo ""
echo -e "${BLUE}🚀 Starting Services${NC}"
echo "================================"
echo ""

# Start services
docker-compose up -d

# Wait for services to be ready
echo "Waiting for services to start..."
sleep 5

# Check if backend is running
if docker-compose ps backend | grep -q "Up"; then
    echo -e "${GREEN}✅ Backend is running${NC}"
else
    echo -e "${RED}❌ Backend failed to start${NC}"
    docker-compose logs backend
    exit 1
fi

# Check if frontend is running
if docker-compose ps frontend | grep -q "Up"; then
    echo -e "${GREEN}✅ Frontend is running${NC}"
else
    echo -e "${RED}❌ Frontend failed to start${NC}"
    docker-compose logs frontend
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo ""
echo -e "${BLUE}📊 Platform is Ready${NC}"
echo "================================"
echo ""
echo -e "${YELLOW}Dashboard:${NC}  http://localhost:3000"
echo -e "${YELLOW}API:${NC}        http://localhost:5000"
echo -e "${YELLOW}Health:${NC}     http://localhost:5000/api/health"
echo ""
echo "Next steps:"
echo "1. Open http://localhost:3000 in your browser"
echo "2. Click 'New Feature'"
echo "3. Enter a feature description"
echo "4. Click 'Generate & Run Tests'"
echo ""
echo "For more commands, run: make help"
echo ""
