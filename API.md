# API Documentation

## Base URL
- Production: `http://localhost:5000`
- Development: `http://localhost:5000`

## Authentication
All requests should include:
```
Content-Type: application/json
```

---

## Endpoints

### 1. Health Check
```
GET /api/health

Response:
{
  "status": "OK",
  "message": "QA Platform is running"
}
```

---

### 2. Generate Tests from Feature Description
```
POST /api/features

Request:
{
  "description": "ProductGallery should display images",
  "targetModules": ["ProductGallery"]
}

Response:
{
  "success": true,
  "testFile": "test_1694520847123.spec.js",
  "generatedTestCount": 24,
  "message": "Generated 24 test cases. Execution started.",
  "testId": 1694520847123
}

Status Codes:
- 200: Success
- 400: Missing description
- 500: Generation failed
```

---

### 3. Get Test Progress (Server-Sent Events)
```
GET /api/tests/progress

Response (streaming):
data: {"browser":"chromium","device":"desktop","completed":1,"total":24,"testName":"Sample Test"}
data: {"browser":"chromium","device":"tablet","completed":2,"total":24,"testName":"Sample Test"}
...

Event Format:
{
  "browser": "chromium" | "firefox" | "webkit",
  "device": "desktop" | "tablet" | "mobile",
  "completed": number,
  "total": number,
  "testName": string
}
```

---

### 4. Get Test Results
```
GET /api/tests/results

Response:
{
  "success": true,
  "results": [
    {
      "timestamp": "2024-09-12T13:18:00Z",
      "testFile": "test_1694520847123.spec.js",
      "total": 24,
      "passed": 20,
      "failed": 4,
      "issues": [],
      "reportPath": "./reports/report.json"
    }
  ],
  "count": 5
}
```

---

### 5. Get Reports
```
GET /api/reports

Response:
{
  "success": true,
  "reports": [
    {
      "name": "2024-09-12_Report_1694520847123.pdf",
      "size": 2048000,
      "created": "2024-09-12T13:18:00Z"
    }
  ]
}
```

---

### 6. Download Report
```
GET /api/reports/download/:filename

Example:
GET /api/reports/download/2024-09-12_Report_1694520847123.pdf

Response: Binary PDF file

Status Codes:
- 200: File found and sent
- 404: File not found
```

---

### 7. Get GitHub Issues
```
GET /api/issues

Response:
{
  "success": true,
  "issues": [
    {
      "number": 145,
      "title": "[Bug] Test failed on mobile - chromium",
      "state": "open",
      "created_at": "2024-09-12T13:18:00Z",
      "html_url": "https://github.com/org/repo/issues/145",
      "body": "Test failure details...",
      "labels": ["bug", "auto-reported", "high"]
    }
  ]
}
```

---

### 8. Get Dashboard Statistics
```
GET /api/dashboard/stats

Response:
{
  "success": true,
  "stats": {
    "totalTests": 120,
    "totalPassed": 100,
    "totalFailed": 20,
    "totalIssues": 8,
    "passRate": "83.3%",
    "recentRuns": 5
  }
}
```

---

## Error Responses

All errors follow this format:
```json
{
  "error": "Error message describing what went wrong",
  "status": 400,
  "timestamp": "2024-09-12T13:18:00Z"
}
```

Common error codes:
- `400`: Bad Request (missing required fields)
- `401`: Unauthorized (invalid API key)
- `404`: Not Found (resource doesn't exist)
- `500`: Internal Server Error (server-side issue)

---

## Rate Limiting

- No strict rate limit in development
- In production, implement rate limiting based on your needs
- Anthropic API has its own rate limits (check their documentation)

---

## Authentication

Currently, the API does not require authentication. In production, you may want to add:

1. API key authentication
2. JWT tokens
3. OAuth2
4. Basic auth

Example implementation with API key:
```javascript
// Add this middleware to server.js
app.use((req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});
```

---

## Webhooks (Future Feature)

To add webhook support:
```javascript
app.post('/api/webhooks/test-complete', (req, res) => {
  const { url } = req.body;
  // Register webhook
  // Call URL when tests complete
});
```

---

## Example Requests

### Using cURL

**Generate tests:**
```bash
curl -X POST http://localhost:5000/api/features \
  -H "Content-Type: application/json" \
  -d '{
    "description": "ProductGallery should display images",
    "targetModules": ["ProductGallery"]
  }'
```

**Get results:**
```bash
curl http://localhost:5000/api/tests/results
```

**Get stats:**
```bash
curl http://localhost:5000/api/dashboard/stats
```

---

### Using JavaScript/Fetch

```javascript
// Generate tests
const response = await fetch('http://localhost:5000/api/features', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    description: 'ProductGallery displays images',
    targetModules: ['ProductGallery']
  })
});

const data = await response.json();
console.log(data);
```

---

### Using Python

```python
import requests

# Generate tests
response = requests.post('http://localhost:5000/api/features', json={
    'description': 'ProductGallery displays images',
    'targetModules': ['ProductGallery']
})

print(response.json())
```

---

## Environment Variables

Configuration via `backend/.env`:
```
ANTHROPIC_API_KEY=sk-ant-xxx
GITHUB_TOKEN=ghp_xxx
TEST_ENV_URL=https://add-to-cart.local
GITHUB_OWNER=Programmershaoun
GITHUB_REPO=divimerce
NODE_ENV=development
PORT=5000
LOG_LEVEL=info
```

---

## Monitoring

### Health Checks
```bash
# Simple health check
curl http://localhost:5000/api/health

# Full stats
curl http://localhost:5000/api/dashboard/stats
```

### Logs
```bash
# View backend logs
docker-compose logs backend

# Follow logs
docker-compose logs -f backend
```

---

## Future Enhancements

1. **Pagination** - For results and reports
2. **Filtering** - By date, status, browser
3. **Search** - Find past test runs
4. **Bulk Operations** - Run multiple tests
5. **Webhooks** - Notify external systems
6. **Authentication** - Secure the API
7. **Rate Limiting** - Prevent abuse
8. **Caching** - Improve performance

---

## Support

For API issues:
1. Check the logs: `docker-compose logs backend`
2. Run health check: `curl http://localhost:5000/api/health`
3. Verify .env configuration
4. Check TROUBLESHOOTING.md
