const express = require('express');
const fs = require('fs');
const path = require('path');
const { runTests } = require('./tests/runner');

const app = express();
const PORT = process.env.PORT || 3456;
const CONFIG_PATH = path.join(__dirname, 'config.json');
const REPORT_PATH = path.join(__dirname, 'reports', 'last-report.json');

app.use(express.static(path.join(__dirname, 'public')));
app.use('/reports', express.static(path.join(__dirname, 'reports')));

let clients = [];
let running = false;

function broadcast(event) {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  clients.forEach((res) => res.write(payload));
}

app.get('/api/config', (req, res) => {
  if (!fs.existsSync(CONFIG_PATH)) {
    return res.status(404).json({ error: 'config.json not found. Copy config.example.json to config.json and edit it.' });
  }
  res.json(JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')));
});

app.get('/api/stream', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();
  clients.push(res);
  req.on('close', () => { clients = clients.filter((c) => c !== res); });
});

app.post('/api/run', express.json(), async (req, res) => {
  if (running) return res.status(409).json({ error: 'A test run is already in progress' });
  if (!fs.existsSync(CONFIG_PATH)) return res.status(400).json({ error: 'config.json not found. Copy config.example.json to config.json first.' });

  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  running = true;
  res.json({ started: true });

  try {
    const { results, summary } = await runTests(config, broadcast);
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, JSON.stringify({ results, summary, finishedAt: new Date().toISOString() }, null, 2));
  } catch (e) {
    broadcast({ type: 'error', message: e.message });
  } finally {
    running = false;
  }
});

app.get('/api/last-report', (req, res) => {
  if (!fs.existsSync(REPORT_PATH)) return res.json(null);
  res.json(JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8')));
});

app.listen(PORT, () => {
  console.log(`\nDiviMerce Test Automation dashboard running at http://localhost:${PORT}\n`);
});
