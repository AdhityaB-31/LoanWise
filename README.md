# 🏦 LoanWise — Loan Approval Prediction System

A full-stack web application that automates loan eligibility decisions using financial logic.

## 📁 Project Structure

```
loan-approval/
├── backend/
│   ├── app.py              # Flask API server
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── public/index.html
│   └── src/
│       ├── App.js
│       ├── index.css       # Design system / global styles
│       ├── components/
│       │   └── Sidebar.js
│       └── pages/
│           ├── Dashboard.js
│           ├── SinglePrediction.js
│           └── BulkUpload.js
└── start.sh                # One-command startup
```

## 🚀 Quick Start

### Option 1 — One Command (Mac/Linux)
```bash
chmod +x start.sh
./start.sh
```

### Option 2 — Manual

**Backend (Terminal 1):**
```bash
cd backend
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
```

**Frontend (Terminal 2):**
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

## ⚙️ API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/predict-single` | Single loan evaluation |
| POST | `/predict-bulk` | Bulk CSV/Excel processing |
| POST | `/download-bulk` | Download results as CSV |
| GET | `/health` | Health check |

## 🧠 Decision Logic

| Rule | Result |
|------|--------|
| Credit History = 0 | ❌ Rejected |
| EMI / Total Income > 50% | ❌ Rejected |
| All checks pass | ✅ Approved |

## 📋 Sample CSV Format

```csv
Loan_ID,Applicant_Name,Monthly_Income,Family_Income,Loan_Amount,Interest_Rate,Loan_Term,Credit_History
LP001,Arun Kumar,50000,15000,2000000,8.5,240,1
LP002,Priya Sharma,25000,,1500000,10,180,0
```

## 💻 Tech Stack

- **Frontend:** React 18, CSS Custom Properties, DM Serif Display + DM Sans fonts
- **Backend:** Python Flask, Pandas, NumPy
- **API:** REST (JSON), CORS enabled
