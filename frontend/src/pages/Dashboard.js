import React from 'react';

export default function Dashboard({ setActivePage }) {
  const features = [
    { icon: '◎', title: 'Single Prediction', desc: 'Evaluate one applicant instantly with real-time EMI calculation and decision reasoning.', page: 'single', tag: 'Instant' },
    { icon: '⊞', title: 'Bulk Upload', desc: 'Upload a CSV or Excel file to process hundreds of loan applications at once.', page: 'bulk', tag: 'Batch' },
    { icon: '⚡', title: 'Explainable Decisions', desc: 'Every approval or rejection comes with a clear reason — not just a verdict.', page: null, tag: 'Transparent' },
  ];

  const rules = [
    { icon: '📋', rule: 'Credit History = 0', result: '❌ Rejected', note: 'Poor credit history is an automatic rejection' },
    { icon: '📊', rule: 'EMI / Income > 50%', result: '❌ Rejected', note: 'Loan burden exceeds safe repayment capacity' },
    { icon: '✅', rule: 'All checks pass', result: '✅ Approved', note: 'Good credit & manageable EMI ratio' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="breadcrumb">Overview</div>
        <h2>Loan Approval System</h2>
        <p>Automated, explainable, and fast — powered by financial logic.</p>
      </div>

      <div className="stats-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-box">
          <div className="stat-box-label">Decision Speed</div>
          <div className="stat-box-value" style={{ fontSize: '1.6rem' }}>&lt; 100ms</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-label">Max Batch Size</div>
          <div className="stat-box-value" style={{ fontSize: '1.6rem' }}>Unlimited</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-label">Explainability</div>
          <div className="stat-box-value" style={{ fontSize: '1.6rem', color: 'var(--success)' }}>100%</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20, marginBottom: 28 }}>
        {features.map((f, i) => (
          <div key={i} className="card" style={{ cursor: f.page ? 'pointer' : 'default', transition: 'box-shadow 0.2s, transform 0.2s' }}
            onClick={() => f.page && setActivePage(f.page)}
            onMouseEnter={e => { if (f.page) { e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <span style={{ fontSize: '1.5rem' }}>{f.icon}</span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', background: 'var(--accent-light)', color: 'var(--accent)', padding: '3px 9px', borderRadius: 20 }}>{f.tag}</span>
            </div>
            <div className="card-title">{f.title}</div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{f.desc}</p>
            {f.page && <div style={{ marginTop: 16, color: 'var(--accent)', fontSize: '0.82rem', fontWeight: 600 }}>Get started →</div>}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">Decision Logic</div>
        <div className="card-subtitle">Rules applied to every loan application</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rules.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '1.2rem' }}>{r.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', fontFamily: 'monospace', color: 'var(--text-primary)' }}>{r.rule}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>{r.note}</div>
              </div>
              <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{r.result}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
