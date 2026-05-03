import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SinglePrediction from './pages/SinglePrediction';
import BulkUpload from './pages/BulkUpload';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('loanwise-theme');
    return saved ? saved === 'dark' : false;
  });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('loanwise-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }, []);

  const pages = {
    dashboard: <Dashboard setActivePage={setActivePage} />,
    single: <SinglePrediction showToast={showToast} />,
    bulk: <BulkUpload showToast={showToast} />,
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} darkMode={darkMode} setDarkMode={setDarkMode} />
      <main className="main-content">
        {pages[activePage]}
      </main>
      {toast && <div className="toast">ℹ️ {toast}</div>}
    </div>
  );
}
