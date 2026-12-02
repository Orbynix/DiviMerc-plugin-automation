const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const winston = require('winston');
const { EventEmitter } = require('events');

dotenv.config();

// Import services
const TestCaseGenerator = require('./services/TestCaseGenerator');
const PlaywrightExecutor = require('./services/PlaywrightExecutor');
const BugDetector = require('./services/BugDetector');
const ReportGenerator = require('./services/ReportGenerator');

// Setup logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/tests.log' }),
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
  ],
});

// Create required directories
['./tests/generated', './reports', './logs', './screenshots'].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));

// Global event emitter for SSE
const testProgressEmitter = new EventEmitter();

// ============================================================================
// API ROUTES
// ============================================================================

// Route 1: Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'QA Platform is running' });
});

// Route 2: Generate tests from feature description
app.post('/api/features', async (req, res) => {
  const { description, targetModules } = req.body;

  if (!description) {
    return res.status(400).json({ error: 'Description required' });
  }

  try {
    logger.info(`Generating tests for feature: ${description.substring(0, 50)}...`);

    // Generate test cases using AI
    const generator = new TestCaseGenerator();
    const testCode = await generator.generateFromFeatureDescription(
      description,
      targetModules || []
    );

    // Save test file
    const timestamp = Date.now();
    const testFileName = `test_${timestamp}.spec.js`;
    const testFilePath = path.join('./tests/generated', testFileName);

    fs.writeFileSync(testFilePath, testCode);
    logger.info(`Test file saved: ${testFilePath}`);

    // Count generated tests
    const testCount = (testCode.match(/test\(/g) || []).length;

    // Start async test execution (don't wait)
    executeTestsAsync(testFilePath, testProgressEmitter);

    res.json({
      success: true,
      testFile: testFileName,
      generatedTestCount: testCount,
      message: `Generated ${testCount} test cases. Execution started.`,
      testId: timestamp,
    });
  } catch (error) {
    logger.error(`Error generating tests: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// Route 3: Get test progress (SSE)
app.get('/api/tests/progress', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  logger.info('New SSE client connected');

  // Send initial message
  res.write(`data: ${JSON.stringify({ message: 'Connected to test progress stream' })}\n\n`);

  const onProgress = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  testProgressEmitter.on('progress', onProgress);

  req.on('close', () => {
    testProgressEmitter.removeListener('progress', onProgress);
    logger.info('SSE client disconnected');
  });
});

// Route 4: Get test results
app.get('/api/tests/results', async (req, res) => {
  try {
    const resultsDir = './reports';
    if (!fs.existsSync(resultsDir)) {
      return res.json({ success: true, results: [], count: 0 });
    }

    const files = fs.readdirSync(resultsDir);
    const results = files
      .filter(f => f.endsWith('.json'))
      .map(f => {
        try {
          const content = fs.readFileSync(path.join(resultsDir, f), 'utf8');
          return JSON.parse(content);
        } catch (e) {
          return null;
        }
      })
      .filter(r => r !== null)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({ success: true, results, count: results.length });
  } catch (error) {
    logger.error(`Error fetching results: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// Route 5: Get reports
app.get('/api/reports', (req, res) => {
  try {
    const reportDir = './reports';
    if (!fs.existsSync(reportDir)) {
      return res.json({ success: true, reports: [] });
    }

    const files = fs.readdirSync(reportDir);
    const reports = files
      .filter(f => f.endsWith('.pdf'))
      .map(f => ({
        name: f,
        size: fs.statSync(path.join(reportDir, f)).size,
        created: fs.statSync(path.join(reportDir, f)).birthtime,
      }))
      .sort((a, b) => b.created - a.created);

    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route 6: Download report
app.get('/api/reports/download/:filename', (req, res) => {
  try {
    const file = path.join('./reports', req.params.filename);
    
    if (!fs.existsSync(file)) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.download(file);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route 7: Get issues
app.get('/api/issues', async (req, res) => {
  try {
    const bugDetector = new BugDetector();
    const issues = await bugDetector.getOpenIssues();
    res.json({ success: true, issues: issues || [] });
  } catch (error) {
    logger.error(`Error fetching issues: ${error.message}`);
    res.json({ success: true, issues: [] }); // Return empty on error
  }
});

// Route 8: Get dashboard stats
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const resultsDir = './reports';
    const files = fs.existsSync(resultsDir) ? fs.readdirSync(resultsDir).filter(f => f.endsWith('.json')) : [];

    let totalTests = 0;
    let totalPassed = 0;
    let totalFailed = 0;
    let totalIssues = 0;

    files.forEach(f => {
      try {
        const content = JSON.parse(fs.readFileSync(path.join(resultsDir, f), 'utf8'));
        totalTests += content.total || 0;
        totalPassed += content.passed || 0;
        totalFailed += content.failed || 0;
        totalIssues += content.issues?.length || 0;
      } catch (e) {
        // Skip invalid files
      }
    });

    const passRate = totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      stats: {
        totalTests,
        totalPassed,
        totalFailed,
        totalIssues,
        passRate: `${passRate}%`,
        recentRuns: files.length,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function executeTestsAsync(testFilePath, emitter) {
  try {
    logger.info(`Starting test execution: ${testFilePath}`);
    
    const executor = new PlaywrightExecutor(emitter);
    const results = await executor.executeTests(testFilePath, {
      devices: ['desktop', 'tablet', 'mobile'],
      browsers: ['chromium'],
    });

    // Analyze failures and create issues
    const bugDetector = new BugDetector();
    const bugs = await bugDetector.analyzeFailures(results);

    // Generate report
    const reportGenerator = new ReportGenerator();
    const reportPath = await reportGenerator.generatePDFReport(results, bugs);

    // Save results as JSON
    const resultsData = {
      timestamp: new Date().toISOString(),
      testFile: testFilePath,
      total: results.length,
      passed: results.filter(r => r.passed > 0).length,
      failed: results.filter(r => r.failed > 0).length,
      issues: bugs,
      reportPath,
      results,
    };

    const resultsFile = path.join(
      './reports',
      `${Date.now()}_results.json`
    );
    fs.writeFileSync(resultsFile, JSON.stringify(resultsData, null, 2));

    logger.info(
      `Tests completed: ${resultsData.passed}/${resultsData.total} passed`
    );

    // Emit final result
    emitter.emit('complete', resultsData);
  } catch (error) {
    logger.error(`Test execution error: ${error.message}`);
    emitter.emit('error', { error: error.message });
  }
}

// ============================================================================
// START SERVER
// ============================================================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`QA Automation Platform server running on port ${PORT}`);
  logger.info(`Dashboard: http://localhost:3000`);
  logger.info(`API: http://localhost:${PORT}/api`);
  logger.info(`Health: http://localhost:${PORT}/api/health`);
});

module.exports = app;
