#!/bin/bash

# QA Automation Platform - Health Check Script

echo "🏥 QA Platform Health Check"
echo "============================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Track status
ERRORS=0

# Check Docker
echo -n "Checking Docker... "
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✅${NC}"
else
    echo -e "${RED}❌ Not installed${NC}"
    ERRORS=$((ERRORS+1))
fi

# Check Docker Compose
echo -n "Checking Docker Compose... "
if command -v docker-compose &> /dev/null; then
    echo -e "${GREEN}✅${NC}"
else
    echo -e "${RED}❌ Not installed${NC}"
    ERRORS=$((ERRORS+1))
fi

# Check .env file
echo -n "Checking backend/.env... "
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✅${NC}"
    
    # Check for API keys
    echo -n "  - ANTHROPIC_API_KEY... "
    if grep -q "ANTHROPIC_API_KEY=sk-ant" backend/.env; then
        echo -e "${GREEN}✅${NC}"
    else
        echo -e "${RED}❌ Not set or invalid${NC}"
        ERRORS=$((ERRORS+1))
    fi
    
    echo -n "  - GITHUB_TOKEN... "
    if grep -q "GITHUB_TOKEN=ghp_" backend/.env; then
        echo -e "${GREEN}✅${NC}"
    else
        echo -e "${RED}❌ Not set or invalid${NC}"
        ERRORS=$((ERRORS+1))
    fi
else
    echo -e "${RED}❌ Not found${NC}"
    ERRORS=$((ERRORS+1))
fi

# Check if containers are running
echo ""
echo "Checking Services..."
echo -n "Backend container... "
if docker ps | grep -q "qa-platform-backend"; then
    echo -e "${GREEN}✅ Running${NC}"
    
    # Check API health
    echo -n "  - API Health Check... "
    if curl -s http://localhost:5000/api/health | grep -q "OK"; then
        echo -e "${GREEN}✅${NC}"
    else
        echo -e "${YELLOW}⚠️  Not responding${NC}"
    fi
else
    echo -e "${RED}❌ Not running${NC}"
fi

echo -n "Frontend container... "
if docker ps | grep -q "qa-platform-frontend"; then
    echo -e "${GREEN}✅ Running${NC}"
else
    echo -e "${RED}❌ Not running${NC}"
fi

# Check ports
echo ""
echo "Checking Ports..."
echo -n "Port 5000 (Backend)... "
if nc -z localhost 5000 2>/dev/null; then
    echo -e "${GREEN}✅ Available${NC}"
else
    echo -e "${RED}❌ Not available${NC}"
    ERRORS=$((ERRORS+1))
fi

echo -n "Port 3000 (Frontend)... "
if nc -z localhost 3000 2>/dev/null; then
    echo -e "${GREEN}✅ Available${NC}"
else
    echo -e "${RED}❌ Not available${NC}"
    ERRORS=$((ERRORS+1))
fi

# Check directories
echo ""
echo "Checking Directories..."
for dir in tests reports logs data; do
    echo -n "$dir/... "
    if [ -d "$dir" ]; then
        echo -e "${GREEN}✅${NC}"
    else
        echo -e "${YELLOW}⚠️  Creating...${NC}"
        mkdir -p "$dir"
    fi
done

# Summary
echo ""
echo "============================"
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ All checks passed!${NC}"
    echo ""
    echo "Your QA Platform is ready to use:"
    echo "  Dashboard: http://localhost:3000"
    echo "  API: http://localhost:5000"
else
    echo -e "${RED}❌ $ERRORS issue(s) found${NC}"
    echo ""
    echo "To fix:"
    echo "1. Check API keys in backend/.env"
    echo "2. Run: docker-compose up -d"
    echo "3. Run this script again"
fi

echo ""
