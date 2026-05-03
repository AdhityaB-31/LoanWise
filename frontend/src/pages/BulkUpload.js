import React, { useState, useRef } from 'react';

const API = 'http://localhost:5000';

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
}

const SAMPLE_CSV = `Loan_ID,Applicant_Name,Monthly_Income,Family_Income,Loan_Amount,Interest_Rate,Loan_Term,Credit_History
LP001,Arun Kumar,50000,15000,2000000,8.5,240,1
LP002,Priya Sharma,25000,,1500000,10,180,0
LP003,Rahul Mehta,80000,20000,3000000,7.5,300,1
LP004,Sneha Patel,30000,5000,2500000,9,180,1
LP005,Kiran Rao,15000,,800000,11,120,0`;

export default function BulkUpload({ showToast }) {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [stats, setStats] = useState(null);
  const [fileType, setFileType] = useState('csv');
  const [resultFilename, setResultFilename] = useState('');
  const fileRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    const valid = f.name.endsWith('.csv') || f.name.endsWith('.xlsx') || f.name.endsWith('.xls');
    if (!valid) { showToast('❌ Only CSV or Excel files are supported'); return; }
    setFile(f);
    setResults(null);
    setStats(null);
    setResultFilename('');
    setFileType(f.name.endsWith('.csv') ? 'csv' : 'excel');
  };

  const handleSubmit = async () => {
    if (!file) { showToast('Please select a file first'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API}/predict-bulk`, { method: 'POST', body: fd });
      const data = await res.json();
      if (data.error) {
        showToast('❌ ' + data.error);
      } else {
        setResults(data.preview);
        setFileType(data.file_type || 'csv');
        setResultFilename(data.result_filename || 'Result');
        setStats({ total: data.total, approved: data.approved, rejected: data.rejected });
      }
    } catch {
      showToast('❌ Cannot connect to backend. Is Flask running on port 5000?');
    }
    setLoading(false);
  };

  const handleDownload = async () => {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API}/download-bulk`, { method: 'POST', body: fd });

      // Check if response is an error JSON
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const err = await res.json();
        showToast('❌ ' + (err.error || 'Download failed'));
        return;
      }

      const blob = await res.blob();
      // Get filename from Content-Disposition header if available, else use resultFilename
      const disposition = res.headers.get('content-disposition') || '';
      const match = disposition.match(/filename="?([^"]+)"?/);
      const downloadName = match ? match[1] : resultFilename || 'Result';

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = downloadName;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast('❌ Download failed. Is Flask running?');
    }
  };

  const downloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'sample_loans.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const cols = ['Loan_ID', 'Applicant_Name', 'Monthly_Income', 'Total_Income', 'Loan_Amount', 'EMI', 'EMI_to_Income', 'Loan_Status', 'Reason'];

  return (
    <div>
      <div className="page-header">
        <div className="breadcrumb">Bulk Upload</div>
        <h2>Process Multiple Applications</h2>
        <p>Upload a CSV or Excel file to evaluate a batch of loan applications at once.</p>
      </div>

      <div style={{ display: 'grid', gap: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <div className="card-title">Upload File</div>
              <div className="card-subtitle" style={{ marginBottom: 0 }}>CSV or Excel — extra columns are fine, result format matches input</div>
            </div>
            <button className="btn btn-outline btn-sm" onClick={downloadSample}>⬇ Sample CSV</button>
          </div>

          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => fileRef.current.click()}
          >
            <input type="file" ref={fileRef} accept=".csv,.xlsx,.xls" onChange={e => handleFile(e.target.files[0])} style={{ display: 'none' }} />
            {file ? (
              <>
                <div className="upload-icon">{fileType === 'csv' ? '📄' : '📊'}</div>
                <h3>{file.name}</h3>
                <p>{(file.size / 1024).toFixed(1)} KB · {fileType.toUpperCase()} · Click to change</p>
              </>
            ) : (
              <>
                <div className="upload-icon">📂</div>
                <h3>Drop your file here</h3>
                <p>or click to browse · CSV or Excel (.xlsx) supported</p>
              </>
            )}
          </div>

          {/* Required columns info */}
          <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)', marginBottom: 8 }}>Required columns</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['Monthly_Income', 'Loan_Amount', 'Interest_Rate', 'Loan_Term', 'Credit_History'].map(c => (
                <span key={c} style={{ fontFamily: 'monospace', fontSize: '0.78rem', background: 'var(--accent-light)', color: 'var(--accent)', padding: '2px 8px', borderRadius: 4 }}>{c}</span>
              ))}
              <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', background: 'var(--bg-card)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: 4, border: '1px solid var(--border)' }}>Family_Income (optional)</span>
            </div>
            <div style={{ marginTop: 8, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              💡 Any extra columns in your file are preserved in the output.
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={!file || loading}>
              {loading ? <><div className="spinner" /> Processing...</> : '⚡ Run Predictions'}
            </button>

            {results && (
              <button className="btn btn-outline" onClick={handleDownload}>
                ⬇ Download {resultFilename}
              </button>
            )}

            {file && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setFile(null); setResults(null); setStats(null); setResultFilename(''); }}>
                Clear
              </button>
            )}

            {resultFilename && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 4 }}>
                → saves as <strong style={{ color: 'var(--text-secondary)' }}>{resultFilename}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="stats-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <div className="stat-box">
              <div className="stat-box-label">Total Processed</div>
              <div className="stat-box-value">{stats.total}</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-label">Approved</div>
              <div className="stat-box-value green">{stats.approved}</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-label">Rejected</div>
              <div className="stat-box-value red">{stats.rejected}</div>
            </div>
          </div>
        )}

        {/* Results table */}
        {results && results.length > 0 && (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="card-title" style={{ marginBottom: 0 }}>Results Preview</div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{results.length} rows</span>
            </div>
            <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
              <table>
                <thead>
                  <tr>{cols.map(c => <th key={c}>{c.replace(/_/g, ' ')}</th>)}</tr>
                </thead>
                <tbody>
                  {results.map((row, i) => (
                    <tr key={i}>
                      <td>{row.Loan_ID ?? '—'}</td>
                      <td>{row.Applicant_Name ?? '—'}</td>
                      <td>₹{fmt(row.Monthly_Income || 0)}</td>
                      <td>₹{fmt(row.Total_Income || 0)}</td>
                      <td>₹{fmt(row.Loan_Amount || 0)}</td>
                      <td>₹{fmt(row.EMI || 0)}</td>
                      <td>{((row.EMI_to_Income || 0) * 100).toFixed(1)}%</td>
                      <td>
                        <span className={`badge badge-${row.Loan_Status === 'Approved' ? 'approved' : 'rejected'}`}>
                          {row.Loan_Status === 'Approved' ? '✓' : '✕'} {row.Loan_Status}
                        </span>
                      </td>
                      <td style={{ maxWidth: 240, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{row.Reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!results && !loading && (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <p>Upload a file and click "Run Predictions" to see results here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
