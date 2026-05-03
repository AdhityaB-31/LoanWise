import React from 'react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'single', label: 'Single Prediction', icon: '◎' },
  { id: 'bulk', label: 'Bulk Upload', icon: '⊞' },
];

export default function Sidebar({ activePage, setActivePage, darkMode, setDarkMode }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-mark">🏦</div>
        <h1>LoanWise</h1>
        <span>Prediction System</span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-label">Navigation</div>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => setActivePage(item.id)}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="theme-toggle" onClick={() => setDarkMode(d => !d)}>
          <span>{darkMode ? '☀️' : '🌙'}</span>
          <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          <div className={`toggle-switch ${darkMode ? 'on' : ''}`}>
            <div className="toggle-knob" />
          </div>
        </button>
      </div>
    </aside>
  );
}
