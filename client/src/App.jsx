import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = '/api';

function App() {
  const [theme, setTheme] = useState('dark');
  const [publicIp, setPublicIp] = useState('...');
  
  const [pingHost, setPingHost] = useState('');
  const [pingResult, setPingResult] = useState(null);
  const [pingLoading, setPingLoading] = useState(false);

  const [portHost, setPortHost] = useState('');
  const [portInput, setPortInput] = useState(''); // Comma separated ports
  const [portResults, setPortResults] = useState(null);
  const [portLoading, setPortLoading] = useState(false);

  const [downloadSpeed, setDownloadSpeed] = useState(null);
  const [uploadSpeed, setUploadSpeed] = useState(null);
  const [speedLoading, setSpeedLoading] = useState(false);

  useEffect(() => {
    fetchPublicIp();
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const fetchPublicIp = async () => {
    try {
      const res = await axios.get(`${API_BASE}/public-ip`);
      setPublicIp(res.data.ip);
    } catch (err) {
      setPublicIp('Error');
    }
  };

  const handlePing = async () => {
    if (!pingHost) return;
    setPingLoading(true);
    setPingResult(null);
    try {
      const res = await axios.post(`${API_BASE}/ping`, { host: pingHost });
      setPingResult(res.data);
      if (!portHost) setPortHost(pingHost);
    } catch (err) {
      setPingResult({ error: 'Ping failed' });
    } finally {
      setPingLoading(false);
    }
  };

  const handlePortCheck = async () => {
    if (!portHost || !portInput) return;
    const ports = portInput.split(',').map(p => parseInt(p.trim())).filter(p => !isNaN(p));
    if (ports.length === 0) return;

    setPortLoading(true);
    setPortResults(null);
    try {
      const res = await axios.post(`${API_BASE}/port-check`, { host: portHost, ports: ports });
      setPortResults(res.data.results);
    } catch (err) {
      setPortResults([{ error: 'Check failed' }]);
    } finally {
      setPortLoading(false);
    }
  };

  const handleSpeedTest = async () => {
    setSpeedLoading(true);
    setDownloadSpeed(null);
    setUploadSpeed(null);
    
    try {
      const dlRes = await axios.get(`${API_BASE}/speed-test`);
      setDownloadSpeed(dlRes.data.speedMbps);

      const uploadSize = 5 * 1024 * 1024;
      const dummyData = new Uint8Array(uploadSize);
      
      const startTime = Date.now();
      await axios.post(`${API_BASE}/speed-test-upload`, dummyData, {
        headers: { 'Content-Type': 'application/octet-stream' }
      });
      const endTime = Date.now();
      
      const duration = (endTime - startTime) / 1000;
      const bits = uploadSize * 8;
      const mbps = (bits / (1024 * 1024) / duration).toFixed(2);
      setUploadSpeed(mbps);
      
    } catch (err) {
      console.error(err);
    } finally {
      setSpeedLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Network Tools : <span className="title-ip">{publicIp}</span></h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="theme-toggle" onClick={fetchPublicIp} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)' }}>
            🔄 Refresh IP
          </button>
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </header>

      <div className="dashboard">
        {/* 1. Ping Tool Card */}
        <div className="card">
          <h2>Ping Tool (2x)</h2>
          <div className="input-group">
            <label>Target IPv4 / Hostname</label>
            <input 
              type="text" 
              placeholder="e.g. 8.8.8.8" 
              value={pingHost}
              onChange={(e) => setPingHost(e.target.value)}
            />
          </div>
          <button onClick={handlePing} disabled={pingLoading}>
            {pingLoading ? 'Pinging...' : 'Start Ping'}
          </button>
          {pingResult && (
            <div className="results">
              <span className={`status-badge ${pingResult.alive ? 'status-online' : 'status-offline'}`}>
                {pingResult.alive ? 'ONLINE' : 'OFFLINE'}
              </span>
              {pingResult.alive && (
                <ul className="result-list" style={{ marginTop: '1rem' }}>
                  <li className="result-item">
                    <span>Avg Latency:</span>
                    <span>{pingResult.time} ms</span>
                  </li>
                </ul>
              )}
            </div>
          )}
        </div>

        {/* 2. Speed Test Card (Moved to 2nd position) */}
        <div className="card">
          <h2>Speed Test</h2>
          <div className="speed-results">
            <div className="speed-card">
              <div className="label">Download</div>
              <div className="value">{downloadSpeed || '--'}</div>
              <div className="unit">Mbps</div>
              {downloadSpeed && <div className="secondary-unit">({(downloadSpeed / 8).toFixed(2)} MB/s)</div>}
            </div>
            <div className="speed-card">
              <div className="label">Upload</div>
              <div className="value">{uploadSpeed || '--'}</div>
              <div className="unit">Mbps</div>
              {uploadSpeed && <div className="secondary-unit">({(uploadSpeed / 8).toFixed(2)} MB/s)</div>}
            </div>
          </div>
          {speedLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
              <div className="loader"></div>
              <span>Testing...</span>
            </div>
          )}
          <button onClick={handleSpeedTest} disabled={speedLoading}>
            {speedLoading ? 'Testing...' : 'Start Full Speed Test'}
          </button>
        </div>

        {/* 3. Port Checker Card (Moved to 3rd position) */}
        <div className="card">
          <h2>Port Checker</h2>
          <div className="input-group">
            <label>Host</label>
            <input 
              type="text" 
              placeholder="e.g. 8.8.8.8" 
              value={portHost}
              onChange={(e) => setPortHost(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Ports (comma separated)</label>
            <input 
              type="text" 
              placeholder="e.g. 80, 443, 3389" 
              value={portInput}
              onChange={(e) => setPortInput(e.target.value)}
            />
          </div>
          <button onClick={handlePortCheck} disabled={portLoading}>
            {portLoading ? 'Checking...' : 'Check Ports'}
          </button>
          {portResults && (
            <div className="results multi-results">
              {portResults.map((res, i) => (
                <div key={i} className={`result-item ${res.status === 'open' ? 'text-online' : 'text-offline'}`}>
                  <span>Port {res.port}:</span>
                  <span>{res.status.toUpperCase()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
