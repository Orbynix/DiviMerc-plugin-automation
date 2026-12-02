import React, { useState, useEffect } from 'react';

export default function TestResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchResults = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/tests/results');
      const data = await res.json();
      if (data.success) {
        setResults(data.results);
      }
    } catch (error) {
      console.error('Failed to fetch results:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="test-results-page">
      <h1>Test Results</h1>

      {loading ? (
        <p className="loading">Loading results...</p>
      ) : results.length > 0 ? (
        <div className="results-table">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Total Tests</th>
                <th>Passed</th>
                <th>Failed</th>
                <th>Pass Rate</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, idx) => (
                <tr key={idx}>
                  <td>{new Date(r.timestamp).toLocaleString()}</td>
                  <td>{r.total}</td>
                  <td style={{color: 'green', fontWeight: 'bold'}}>{r.passed}</td>
                  <td style={{color: 'red', fontWeight: 'bold'}}>{r.failed}</td>
                  <td>{((r.passed / r.total) * 100).toFixed(1)}%</td>
                  <td>{r.passed === r.total ? '✅ PASS' : '⚠️ FAIL'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-state">No test results yet. Create a new feature to start testing!</p>
      )}
    </div>
  );
}
