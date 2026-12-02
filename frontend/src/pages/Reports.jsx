import React, { useState, useEffect } from 'react';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/reports');
      const data = await res.json();
      if (data.success) {
        setReports(data.reports);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes) => {
    const kb = bytes / 1024;
    return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb.toFixed(1)} KB`;
  };

  return (
    <div className="reports-page">
      <h1>Test Reports</h1>

      {loading ? (
        <p className="loading">Loading reports...</p>
      ) : reports.length > 0 ? (
        <div className="reports-list">
          {reports.map((report, idx) => (
            <div key={idx} className="report-item">
              <div className="report-info">
                <h3>{report.name}</h3>
                <p className="report-meta">
                  {formatSize(report.size)} • {new Date(report.created).toLocaleString()}
                </p>
              </div>
              <a 
                href={`http://localhost:5000/api/reports/download/${report.name}`}
                className="btn-download"
              >
                📥 Download
              </a>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-state">No reports generated yet. Run tests to generate reports.</p>
      )}
    </div>
  );
}
