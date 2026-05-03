# 🏦 Loan Approval Prediction System

## 📌 Overview

The **Loan Approval Prediction System** is a full-stack web application that automates loan eligibility decisions using financial logic and optional machine learning.

It supports:

* ✅ **Single Loan Verification** (manual input via UI)
* ✅ **Bulk Loan Verification** (CSV/Excel upload)

The system evaluates applicants based on income, loan details, and credit history, and provides:

* Loan approval status (Approved / Rejected)
* EMI calculation
* Clear reasoning for decisions
* Downloadable results for bulk processing

---

## 🎯 Objectives

* Automate loan approval decisions
* Reduce manual effort and bias
* Provide fast and explainable outputs
* Support both individual and bulk predictions
* Build a scalable, real-world financial system

---

## ⚙️ Features

### 🔹 Single Loan Prediction

* Input applicant details via UI
* Instant result display
* Shows EMI, income ratio, and reason

### 🔹 Bulk Loan Prediction

* Upload CSV or Excel file
* Processes multiple records
* Displays results in table format
* Download processed output file

### 🔹 Explainable AI

* Displays **reason** for approval/rejection
* Improves transparency and trust

### 🌗 Theme Support (Dark & Light Mode)

* Toggle between light and dark themes
* Automatically detects system preference
* Saves user preference (local storage)
* Applies across all UI components (forms, tables, cards)

---

## 🧾 Input Parameters

| Field          | Description              | Required |
| -------------- | ------------------------ | -------- |
| Loan_ID        | Unique identifier        | ✅        |
| Applicant_Name | Name of applicant        | ✅        |
| Monthly_Income | Applicant monthly salary | ✅        |
| Family_Income  | Additional family income | ❌        |
| Loan_Amount    | Requested loan amount    | ✅        |
| Interest_Rate  | Annual interest (%)      | ✅        |
| Loan_Term      | Loan duration (months)   | ✅        |
| Credit_History | 1 = Good, 0 = Bad        | ✅        |

---

## 📁 Input File Format (CSV)

```csv
Loan_ID,Applicant_Name,Monthly_Income,Family_Income,Loan_Amount,Interest_Rate,Loan_Term,Credit_History
LP001,Arun Kumar,50000,15000,2000000,8.5,240,1
LP002,Priya Sharma,25000,,1500000,10,180,0
```

---

## 📤 Output File Format

```csv
Loan_ID,Applicant_Name,Total_Income,EMI,EMI_to_Income,Loan_Status,Reason
LP001,Arun Kumar,65000,17356,0.26,Approved,Good income + low EMI
LP002,Priya Sharma,25000,16145,0.64,Rejected,High EMI
```

---

## 🧠 Core Logic

### 🔹 EMI Calculation

[
EMI = \frac{P \cdot r \cdot (1+r)^n}{(1+r)^n - 1}
]

Where:

* **P** = Loan Amount
* **r** = Monthly interest rate
* **n** = Loan term (months)

---

### 🔹 Income Calculation

```
Total_Income = Monthly_Income + Family_Income (if available)
```

---

### 🔹 Decision Rules

* If **Credit_History = 0** → ❌ Rejected
* If **EMI / Total_Income > 0.5** → ❌ Rejected
* Otherwise → ✅ Approved

---

## 🏗️ System Architecture

```
React Frontend → API (Flask/FastAPI) → Processing → Prediction → Response → UI
```

---

## 💻 Tech Stack

### 🔹 Frontend

* React.js
* HTML, CSS, JavaScript

### 🔹 Backend

* Python (Flask / FastAPI)

### 🔹 Libraries

* Pandas
* NumPy
* Scikit-learn (optional)
* Matplotlib (optional)

---

## 🔌 API Endpoints

### ✅ Single Prediction

**POST** `/predict-single`

#### Request

```json
{
  "Monthly_Income": 50000,
  "Family_Income": 15000,
  "Loan_Amount": 2000000,
  "Interest_Rate": 8.5,
  "Loan_Term": 240,
  "Credit_History": 1
}
```

#### Response

```json
{
  "Loan_Status": "Approved",
  "EMI": 17356,
  "EMI_to_Income": 0.26,
  "Reason": "Eligible based on income and EMI"
}
```

---

### ✅ Bulk Prediction

**POST** `/predict-bulk`

* Upload CSV/Excel file
* Returns processed file or JSON response

---

## 🖥️ UI Design

### 🔹 Single Prediction Page

* Input form (Applicant + loan details)
* Predict button
* Result card (status, EMI, reason)

### 🔹 Bulk Upload Page

* File upload option
* Table preview of results
* Download processed file

### 🔹 Theme Toggle

* Light/Dark switch (top-right corner)
* Applies across entire application

---

## ⚠️ Edge Case Handling

* Missing Family_Income → treated as 0
* Zero income → automatic rejection
* Invalid/negative values → input validation
* Missing columns → error handling
* Large datasets → efficient processing

---

## 🚀 Future Enhancements

* Integrate ML models (Logistic Regression, Random Forest)
* Add Explainable AI (detailed reasoning visualization)
* Deploy on cloud (AWS / Vercel / Render)
* Add user authentication system
* Real-time API integration

---

## 💡 Project Highlights

* Full-stack implementation (React + Python)
* Supports **single & bulk processing**
* Real-world banking logic
* Explainable decision system
* Modern UI with dark/light themes
* Scalable and extensible architecture

---

## 📌 Conclusion

The Loan Approval Prediction System provides a smart, efficient, and transparent solution for loan eligibility evaluation. It combines financial logic with modern web technologies to create a real-world applicable system.

---

## 🙌 Acknowledgment

This project is developed as part of academic and practical learning to explore machine learning, full-stack development, and financial systems.

---

## 📧 Contact

For queries or collaboration, feel free to connect.

