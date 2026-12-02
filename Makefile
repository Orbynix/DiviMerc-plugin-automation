.PHONY: help install setup start stop logs clean

help:
	@echo "QA Automation Platform - Available Commands"
	@echo ""
	@echo "  make install      - Install dependencies"
	@echo "  make setup        - Setup environment files"
	@echo "  make start        - Start all services (production)"
	@echo "  make stop         - Stop all services"
	@echo "  make logs         - View Docker logs"
	@echo "  make clean        - Remove containers"
	@echo "  make reset        - Reset everything"
	@echo ""

install:
	@echo "Installing backend dependencies..."
	cd backend && npm install
	@echo "Installing frontend dependencies..."
	cd frontend && npm install
	@echo "✅ Installation complete"

setup:
	@if [ -f backend/.env ]; then \
		echo "✅ .env already exists"; \
	else \
		cp backend/.env.example backend/.env; \
		echo "✅ .env created - Please update with your API keys"; \
	fi

start:
	@echo "Starting QA Platform..."
	docker-compose up -d
	@echo "✅ Services started"
	@echo "   Backend: http://localhost:5000"
	@echo "   Frontend: http://localhost:3000"

stop:
	docker-compose down
	@echo "✅ Services stopped"

logs:
	docker-compose logs -f

clean:
	docker-compose down -v
	@echo "✅ Containers removed"

reset:
	docker-compose down -v
	rm -rf logs/ reports/ screenshots/
	mkdir -p logs reports screenshots
	@echo "✅ Everything reset"

build:
	docker-compose build

push:
	@echo "Building Docker images..."
	docker build -t qa-platform-backend:latest ./backend
	docker build -t qa-platform-frontend:latest ./frontend
	@echo "✅ Images built"
