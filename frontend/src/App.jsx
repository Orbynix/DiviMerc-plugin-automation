import React, { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import NewFeature from './pages/NewFeature';
import TestResults from './pages/TestResults';
import Reports from './pages/Reports';
import './App.css';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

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
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🤖 QA Automation Platform</h1>
          <p>AI-Powered Testing for Divi & DiviMerce</p>
        </div>

        {stats && (
          <div className="header-stats">
            <div className="stat">
              <span className="label">Pass Rate</span>
              <span className="value">{stats.passRate}</span>
            </div>
            <div className="stat">
              <span className="label">Tests</span>
              <span className="value">{stats.totalTests}</span>
            </div>
            <div className="stat">
              <span className="label">Issues</span>
              <span className="value">{stats.totalIssues}</span>
            </div>
          </div>
        )}
      </header>

      <nav className="app-nav">
        <button 
          className={`nav-link ${currentPage === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentPage('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={`nav-link primary ${currentPage === 'new-feature' ? 'active' : ''}`}
          onClick={() => setCurrentPage('new-feature')}
        >
          + New Feature
        </button>
        <button 
          className={`nav-link ${currentPage === 'results' ? 'active' : ''}`}
          onClick={() => setCurrentPage('results')}
        >
          Test Results
        </button>
        <button 
          className={`nav-link ${currentPage === 'reports' ? 'active' : ''}`}
          onClick={() => setCurrentPage('reports')}
        >
          Reports
        </button>
      </nav>

      <main className="app-main">
        {currentPage === 'dashboard' && <Dashboard />}
        {currentPage === 'new-feature' && <NewFeature />}
        {currentPage === 'results' && <TestResults />}
        {currentPage === 'reports' && <Reports />}
      </main>

      <footer className="app-footer">
        <p>QA Automation Platform v1.0 | AI-Powered by Claude</p>
      </footer>
    </div>
  );
}
