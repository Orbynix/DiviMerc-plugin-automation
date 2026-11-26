const runBtn = document.getElementById('runBtn');
const statusEl = document.getElementById('status');
const logEl = document.getElementById('log');
const summaryEl = document.getElementById('summary');
const statTotal = document.getElementById('statTotal');
const statPass = document.getElementById('statPass');
const statFail = document.getElementById('statFail');
const resultsBody = document.getElementById('resultsBody');
const showPassed = document.getElementById('showPassed');
const showFailed = document.getElementById('showFailed');

let total = 0, passed = 0, failed = 0;

function log(msg) {
  const line = document.createElement('div');
  line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight;
}

function addResultRow(r) {
  total++; r.pass ? passed++ : failed++;
  statTotal.textContent = total; statPass.textContent = passed; statFail.textContent = failed;
  summaryEl.hidden = false;

  const tr = document.createElement('tr');
  tr.className = r.pass ? 'pass' : 'fail';
  tr.dataset.pass = r.pass;
  tr.innerHTML = `
    <td>${r.pass ? 'PASS' : 'FAIL'}</td>
    <td>${escapeHtml(r.device)}</td>
    <td>${escapeHtml(r.page)}</td>
    <td>${escapeHtml(r.module)}</td>
    <td>${escapeHtml(r.check)}</td>
    <td>${escapeHtml(r.message || '')}</td>
    <td>${r.screenshot ? `<a class="shot-link" href="/reports/${r.screenshot}" target="_blank">view</a>` : ''}</td>
  `;
  resultsBody.appendChild(tr);
  applyFilters();
}

function applyFilters() {
  const sp = showPassed.checked, sf = showFailed.checked;
  [...resultsBody.children].forEach((tr) => {
    const isPass = tr.dataset.pass === 'true';
    tr.style.display = (isPass && sp) || (!isPass && sf) ? '' : 'none';
  });
}
showPassed.addEventListener('change', applyFilters);
showFailed.addEventListener('change', applyFilters);

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function resetUI() {
  total = passed = failed = 0;
  resultsBody.innerHTML = '';
  logEl.innerHTML = '';
  summaryEl.hidden = true;
}

const evtSource = new EventSource('/api/stream');
evtSource.onmessage = (e) => {
  const evt = JSON.parse(e.data);
  if (evt.type === 'start') {
    log(`Starting run across ${evt.totalDevices} device(s) and ${evt.totalPages} page(s)...`);
  } else if (evt.type === 'log') {
    log(evt.message);
  } else if (evt.type === 'result') {
    addResultRow(evt);
  } else if (evt.type === 'done') {
    statusEl.textContent = `Done - ${evt.summary.passed}/${evt.summary.total} passed`;
    runBtn.disabled = false;
    runBtn.textContent = '▶ Run Full Test';
  } else if (evt.type === 'error') {
    log(`ERROR: ${evt.message}`);
    statusEl.textContent = 'Error';
    runBtn.disabled = false;
    runBtn.textContent = '▶ Run Full Test';
  }
};

runBtn.addEventListener('click', async () => {
  resetUI();
  runBtn.disabled = true;
  runBtn.textContent = 'Running...';
  statusEl.textContent = 'Running...';
  const res = await fetch('/api/run', { method: 'POST' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    log(`Could not start: ${err.error || res.statusText}`);
    runBtn.disabled = false;
    runBtn.textContent = '▶ Run Full Test';
  }
});

// load last report on page open, if present
fetch('/api/last-report').then((r) => r.json()).then((report) => {
  if (!report) return;
  resetUI();
  report.results.forEach(addResultRow);
  statusEl.textContent = `Last run: ${report.summary.passed}/${report.summary.total} passed (${new Date(report.finishedAt).toLocaleString()})`;
});
