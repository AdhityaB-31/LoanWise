import React, { useState } from 'react';

const API = 'http://localhost:5000';

const defaultForm = {
  Loan_ID: '', Applicant_Name: '',
  Monthly_Income: '', Family_Income: '',
  Loan_Amount: '', Interest_Rate: '',
  Loan_Term: '', Credit_History: '1',
};

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
}

export default function SinglePrediction({ showToast }) {
  const [form, setForm] = useState(defaultForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.Monthly_Income || +form.Monthly_Income <= 0) e.Monthly_Income = 'Required';
    if (!form.Loan_Amount || +form.Loan_Amount <= 0) e.Loan_Amount = 'Required';
    if (!form.Interest_Rate || +form.Interest_Rate < 0) e.Interest_Rate = 'Required';
    if (!form.Loan_Term || +form.Loan_Term <= 0) e.Loan_Term = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API}/predict-single`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          Monthly_Income: +form.Monthly_Income,
          Family_Income: +form.Family_Income || 0,
          Loan_Amount: +form.Loan_Amount,
          Interest_Rate: +form.Interest_Rate,
          Loan_Term: +form.Loan_Term,
          Credit_History: +form.Credit_History,
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      showToast('❌ Cannot connect to backend. Is Flask running on port 5000?');
    }
    setLoading(false);
  };

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
  };

  const fields = [
    { key: 'Loan_ID', label: 'Loan ID', placeholder: 'LP001', required: false },
    { key: 'Applicant_Name', label: 'Applicant Name', placeholder: 'John Doe', required: false },
    { key: 'Monthly_Income', label: 'Monthly Income', placeholder: '50000', prefix: '₹', required: true },
    { key: 'Family_Income', label: 'Family Income', placeholder: '0 (optional)', prefix: '₹', required: false },
    { key: 'Loan_Amount', label: 'Loan Amount', placeholder: '2000000', prefix: '₹', required: true },
    { key: 'Interest_Rate', label: 'Interest Rate', placeholder: '8.5', suffix: '%', required: true },
    { key: 'Loan_Term', label: 'Loan Term', placeholder: '240', suffix: 'months', required: true },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="breadcrumb">Single Prediction</div>
        <h2>Evaluate a Loan Application</h2>
        <p>Fill in the applicant's financial details to get an instant decision.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1fr' : '1fr', gap: 24, alignItems: 'start' }}>
        <div className="card">
          <div className="card-title">Applicant Details</div>
          <div className="card-subtitle">Fields marked with * are required</div>

          <div className="form-grid">
            {fields.map(f => (
              <div className="form-group" key={f.key}>
                <label>
                  {f.label}
                  {f.required ? <span className="required"> *</span> : <span className="optional"> (optional)</span>}
                </label>
                <div className="input-wrap">
                  {f.prefix && <span className="prefix">{f.prefix}</span>}
                  <input
                    type={['Monthly_Income','Family_Income','Loan_Amount','Interest_Rate','Loan_Term'].includes(f.key) ? 'number' : 'text'}
                    className={f.prefix ? 'has-prefix' : ''}
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChange={e => set(f.key, e.target.value)}
                    min={0}
                    style={errors[f.key] ? { borderColor: 'var(--danger)' } : {}}
                  />
                </div>
                {errors[f.key] && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{errors[f.key]}</span>}
              </div>
            ))}

            <div className="form-group">
              <label>Credit History <span className="required">*</span></label>
              <select value={form.Credit_History} onChange={e => set('Credit_History', e.target.value)}>
                <option value="1">✅ Good (1)</option>
                <option value="0">❌ Bad (0)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? <><div className="spinner" /> Evaluating...</> : '⚡ Predict Now'}
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => { setForm(defaultForm); setResult(null); setErrors({}); }}>
              Reset
            </button>
          </div>
        </div>

        {result && (
          <div className={`result-card ${result.Loan_Status === 'Approved' ? 'approved' : 'rejected'}`}>
            <div className="result-status">
              <div className="status-icon">{result.Loan_Status === 'Approved' ? '✓' : '✕'}</div>
              <div>
                <div className="result-status" style={{ margin: 0 }}>
                  <span className="status-label">{result.Loan_Status}</span>
                </div>
                {form.Applicant_Name && <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{form.Applicant_Name}</div>}
              </div>
            </div>

            <div className="result-grid">
              <div className="result-stat">
                <div className="result-stat-label">Monthly EMI</div>
                <div className="result-stat-value">₹{fmt(result.EMI)}</div>
              </div>
              <div className="result-stat">
                <div className="result-stat-label">Total Income</div>
                <div className="result-stat-value">₹{fmt(result.Total_Income)}</div>
              </div>
              <div className="result-stat">
                <div className="result-stat-label">EMI / Income</div>
                <div className="result-stat-value">{(result.EMI_to_Income * 100).toFixed(1)}%</div>
              </div>
              <div className="result-stat">
                <div className="result-stat-label">Loan Amount</div>
                <div className="result-stat-value">₹{fmt(form.Loan_Amount)}</div>
              </div>
            </div>

            <div className="result-reason">
              <span>💬</span>
              <span>{result.Reason}</span>
            </div>

            {result.Loan_Status === 'Approved' && (
              <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(255,255,255,0.4)', borderRadius: 8, fontSize: '0.82rem', color: 'var(--success)' }}>
                ✅ This applicant qualifies. EMI is within 50% of total income and credit history is good.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
