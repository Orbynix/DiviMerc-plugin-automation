import React, { useState, useEffect } from 'react';
import TestProgressBar from '../components/TestProgressBar';

export default function Dashboard() {
  const [results, setResults] = useState([]);
  const [issues, setIssues] = useState([]);
  const [testRunning, setTestRunning] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchResults();
    fetchIssues();
    fetchStats();

    const eventSource = new EventSource('http://localhost:5000/api/tests/progress');

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.completed !== undefined) {
        setTestRunning(data.completed < data.total);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      setTestRunning(false);
    };

    return () => eventSource.close();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/tests/results');
      const data = await res.json();
      if (data.success) {
        setResults(data.results.slice(0, 10));
      }
    } catch (error) {
      console.error('Failed to fetch results:', error);
    }
  };

  const fetchIssues = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/issues');
      const data = await res.json();
      if (data.success) {
        setIssues(data.issues.slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to fetch issues:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/dashboard/stats');
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  return (
    <div className="dashboard">
      {testRunning && <TestProgressBar />}

      <section className="summary-cards">
        {stats && (
          <>
            <div className="card success">
              <div className="card-value">{stats.totalPassed}</div>
              <div className="card-label">Passed Tests</div>
            </div>
            <div className="card danger">
              <div className="card-value">{stats.totalFailed}</div>
              <div className="card-label">Failed Tests</div>
            </div>
            <div className="card warning">
              <div className="card-value">{stats.totalIssues}</div>
              <div className="card-label">Issues Found</div>
            </div>
            <div className="card info">
              <div className="card-value">{stats.passRate}</div>
              <div className="card-label">Pass Rate</div>
            </div>
          </>
        )}
      </section>

      <section className="results-section">
        <h2>Recent Test Results</h2>
        {results.length > 0 ? (
          <div className="results-table">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Tests</th>
                  <th>Passed</th>
                  <th>Failed</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, idx) => (
                  <tr key={idx}>
                    <td>{new Date(r.timestamp).toLocaleString()}</td>
                    <td>{r.total}</td>
                    <td style={{color: 'green'}}>{r.passed}</td>
                    <td style={{color: 'red'}}>{r.failed}</td>
                    <td>{r.passed === r.total ? '✅ PASS' : '❌ FAIL'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No test results yet. Create a new feature to get started!</p>
        )}
      </section>

      <section className="issues-section">
        <h2>Latest Issues</h2>
        {issues.length > 0 ? (
          <div className="issues-list">
            {issues.map((issue, idx) => (
              <div key={idx} className="issue-card">
                <h4>{issue.title}</h4>
                <p>#{issue.number} • {issue.state.toUpperCase()}</p>
                <a href={issue.html_url} target="_blank" rel="noopener noreferrer">
                  View on GitHub →
                </a>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No issues found. Great job! ✅</p>
        )}
      </section>
    </div>
  );
}
