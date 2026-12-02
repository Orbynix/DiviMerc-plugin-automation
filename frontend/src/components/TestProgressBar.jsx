import React, { useState, useEffect } from 'react';

export default function TestProgressBar() {
  const [progress, setProgress] = useState(0);
  const [currentTest, setCurrentTest] = useState('');
  const [completed, setCompleted] = useState(0);
  const [total, setTotal] = useState(24);

  useEffect(() => {
    const eventSource = new EventSource('http://localhost:5000/api/tests/progress');

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.completed !== undefined) {
          setCurrentTest(`${data.browser} - ${data.device}`);
          setCompleted(data.completed);
          setTotal(data.total || 24);
          setProgress((data.completed / data.total) * 100);
        }
      } catch (error) {
        console.error('Failed to parse progress:', error);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => eventSource.close();
  }, []);

  return (
    <div className="progress-container">
      <h3>⏳ Test Progress</h3>
      
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${progress}%` }}
        >
          <span className="progress-text">{progress.toFixed(0)}%</span>
        </div>
      </div>

      <div className="progress-info">
        <span className="completed">{completed}/{total} tests</span>
        <span className="current-test">Running: {currentTest || 'Starting...'}</span>
      </div>
    </div>
  );
}
