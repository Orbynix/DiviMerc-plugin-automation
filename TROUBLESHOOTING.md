# 🔧 QA Automation Platform - Troubleshooting Guide

## Common Issues & Solutions

### 1. Port Already in Use

**Problem:** `Address already in use` error when starting

**Solution:**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use Docker
docker-compose down
docker-compose up -d
```

---

### 2. API Key Not Working

**Problem:** `401 Unauthorized` or `Invalid API key`

**Symptoms:**
- Tests don't generate
- Error message: "Authentication failed"
- Dashboard shows "API error"

**Solution:**
1. Verify key format in `backend/.env`:
   - Anthropic: starts with `sk-ant-`
   - GitHub: starts with `ghp_`

2. Check for quotes:
   ```
   WRONG:  ANTHROPIC_API_KEY="sk-ant-xxx"
   RIGHT:  ANTHROPIC_API_KEY=sk-ant-xxx
   ```

3. Regenerate keys:
   - Anthropic: https://console.anthropic.com
   - GitHub: https://github.com/settings/tokens

4. Restart services:
   ```bash
   docker-compose restart backend
   ```

---

### 3. Docker Command Not Found

**Problem:** `docker: command not found`

**Solution:**
- Install Docker Desktop: https://www.docker.com/products/docker-desktop
- Restart your terminal after installation
- Check installation: `docker --version`

---

### 4. Can't Connect to Backend

**Problem:** `http://localhost:5000` not responding

**Solution:**
```bash
# Check if backend is running
docker-compose ps

# View backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend

# Check if port is open
lsof -i :5000
```

---

### 5. Can't Connect to Frontend

**Problem:** `http://localhost:3000` not responding

**Solution:**
```bash
# Check if frontend is running
docker-compose ps

# View frontend logs
docker-compose logs frontend

# Rebuild and restart
docker-compose down
docker-compose up -d

# Check port
lsof -i :3000
```

---

### 6. Tests Not Generating

**Problem:** "Failed to generate tests" error

**Causes & Solutions:**

**Cause 1: Invalid API Key**
```bash
# Edit .env and verify ANTHROPIC_API_KEY
nano backend/.env

# Check format: sk-ant-xxxxx
# No quotes around the key
```

**Cause 2: Network Issue**
```bash
# Test connectivity
curl https://api.anthropic.com/health

# Or check in Docker logs
docker-compose logs backend | grep -i anthropic
```

**Cause 3: Rate Limited**
- Wait a few minutes
- Check API usage: https://console.anthropic.com

---

### 7. GitHub Issues Not Creating

**Problem:** Test failures but no GitHub issues created

**Solution:**
1. Verify GitHub token in `backend/.env`:
   ```bash
   nano backend/.env
   # Check: GITHUB_TOKEN=ghp_xxxxx
   ```

2. Check token has `repo` scope:
   - https://github.com/settings/tokens
   - Click on your token
   - Verify "repo" checkbox is checked

3. Verify repo settings:
   ```bash
   # In backend/.env, check:
   GITHUB_OWNER=your-username
   GITHUB_REPO=your-repo-name
   ```

4. View logs:
   ```bash
   docker-compose logs backend | grep -i github
   ```

---

### 8. Dashboard Loads But No Data

**Problem:** Dashboard opens but stats show 0

**Solution:**
1. This is normal initially - no tests have run yet
2. Create first test:
   - Click "New Feature"
   - Enter description
   - Click "Generate & Run Tests"
3. Stats will update after tests complete

---

### 9. Services Start But Exit Immediately

**Problem:** `docker-compose up` shows services exiting

**Solution:**
```bash
# Check logs for errors
docker-compose logs backend
docker-compose logs frontend

# Common causes:
# 1. Missing .env file → docker-compose down && cp backend/.env.example backend/.env
# 2. Invalid configuration → Edit backend/.env
# 3. Port conflicts → Kill other processes
```

---

### 10. "Cannot find module" Error

**Problem:** Backend crashes with module errors

**Solution:**
```bash
# Rebuild containers (fresh npm install)
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

---

### 11. Disk Space Issues

**Problem:** Docker runs out of space

**Solution:**
```bash
# Clean up Docker
docker system prune -a

# Remove old reports/logs
rm -rf reports/* logs/*

# Check disk space
df -h
```

---

### 12. Environment File Issues

**Problem:** Changes to .env not taking effect

**Solution:**
```bash
# Restart services to reload .env
docker-compose down
docker-compose up -d

# OR just restart backend
docker-compose restart backend
```

---

## Quick Diagnostics

### Run Health Check
```bash
./health-check.sh
```

### View All Logs
```bash
docker-compose logs
```

### View Specific Service Logs
```bash
# Backend logs
docker-compose logs backend

# Frontend logs
docker-compose logs frontend

# Continuous logs
docker-compose logs -f backend
```

### Check Container Status
```bash
docker-compose ps
```

### Test API Connection
```bash
# Health check
curl http://localhost:5000/api/health

# Dashboard stats
curl http://localhost:5000/api/dashboard/stats
```

---

## Reset Everything

If nothing works, nuclear option:

```bash
# Stop and remove everything
docker-compose down -v

# Remove all reports/logs
rm -rf reports/* logs/* tests/generated/*

# Clean Docker
docker system prune -a

# Reset .env
cp backend/.env.example backend/.env

# Start fresh
docker-compose build
docker-compose up -d
```

Then:
1. Edit `backend/.env` with your API keys
2. Open http://localhost:3000
3. Try again

---

## Getting Help

1. **Check logs first:**
   ```bash
   docker-compose logs backend | tail -50
   ```

2. **Run health check:**
   ```bash
   ./health-check.sh
   ```

3. **Common solutions:**
   - Restart: `docker-compose restart`
   - Rebuild: `docker-compose build --no-cache`
   - Reset: `make reset`

4. **Still stuck?**
   - Check README.md for full documentation
   - Review API key format carefully
   - Ensure ports 3000 and 5000 are free
   - Try on a different machine/network

---

## Quick Reference

| Problem | Command |
|---------|---------|
| Services won't start | `docker-compose up -d` |
| Check if running | `docker-compose ps` |
| View logs | `docker-compose logs -f` |
| Restart services | `docker-compose restart` |
| Stop services | `docker-compose stop` |
| Remove everything | `docker-compose down -v` |
| Health check | `./health-check.sh` |
| Reset all | `make reset` |

---

## Still Need Help?

1. Read through this entire guide
2. Check the README.md in the project root
3. Review the logs: `docker-compose logs`
4. Try the reset procedure above
5. Verify API keys are correct
6. Check that Docker is installed and running

Good luck! 🚀
