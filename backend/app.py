from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import pandas as pd
import io
import os

app = Flask(__name__)
CORS(app)

REQUIRED_COLS = ["Monthly_Income", "Loan_Amount", "Interest_Rate", "Loan_Term", "Credit_History"]


# ── EMI & prediction logic ──────────────────────────────────────────────────

def calculate_emi(principal, annual_rate, months):
    if annual_rate == 0:
        return round(principal / months, 2)
    r = annual_rate / 100 / 12
    return round((principal * r * (1 + r) ** months) / ((1 + r) ** months - 1), 2)


def predict_loan(data):
    try:
        monthly_income = float(data.get("Monthly_Income", 0) or 0)
        family_income  = float(data.get("Family_Income",  0) or 0)
        loan_amount    = float(data.get("Loan_Amount",    0) or 0)
        interest_rate  = float(data.get("Interest_Rate",  0) or 0)
        loan_term      = int(  data.get("Loan_Term",      0) or 0)
        credit_history = int(  data.get("Credit_History", 0) or 0)

        total_income = monthly_income + family_income

        if total_income <= 0:
            return {"Loan_Status": "Rejected", "EMI": 0, "EMI_to_Income": 0,
                    "Total_Income": 0, "Reason": "Zero or invalid income"}
        if loan_amount <= 0 or loan_term <= 0:
            return {"Loan_Status": "Rejected", "EMI": 0, "EMI_to_Income": 0,
                    "Total_Income": total_income, "Reason": "Invalid loan amount or term"}

        emi       = calculate_emi(loan_amount, interest_rate, loan_term)
        emi_ratio = round(emi / total_income, 4)

        if credit_history == 0:
            return {"Loan_Status": "Rejected", "EMI": emi, "EMI_to_Income": emi_ratio,
                    "Total_Income": total_income, "Reason": "Poor credit history"}
        if emi_ratio > 0.5:
            return {"Loan_Status": "Rejected", "EMI": emi, "EMI_to_Income": emi_ratio,
                    "Total_Income": total_income,
                    "Reason": f"EMI ({round(emi_ratio*100)}%) exceeds 50% of income"}

        return {"Loan_Status": "Approved", "EMI": emi, "EMI_to_Income": emi_ratio,
                "Total_Income": total_income,
                "Reason": f"Good credit history & EMI ratio ({round(emi_ratio*100)}%) is within limit"}
    except Exception as e:
        return {"Loan_Status": "Rejected", "EMI": 0, "EMI_to_Income": 0,
                "Total_Income": 0, "Reason": f"Processing error: {str(e)}"}


# ── File helpers ─────────────────────────────────────────────────────────────

def result_filename(original_name):
    """loans.csv → loans-Result.csv  |  data.xlsx → data-Result.xlsx"""
    base, ext = os.path.splitext(original_name)
    return f"{base}-Result{ext}"


def detect_file_type(filename):
    fn = filename.lower()
    if fn.endswith(".csv"):
        return "csv"
    elif fn.endswith((".xlsx", ".xls")):
        return "excel"
    return None


def read_uploaded_file(file, filename):
    """
    Read CSV or Excel.
    For Excel: scan every sheet and pick the first one that contains
    ALL required columns (handles extra surrounding columns gracefully).
    Returns (df, file_type, sheet_name_or_None).
    Raises ValueError with a helpful message if columns are missing.
    """
    ftype = detect_file_type(filename)
    if ftype is None:
        raise ValueError("Unsupported file format. Please upload a CSV or Excel (.xlsx / .xls) file.")

    if ftype == "csv":
        df = pd.read_csv(file)
        df.columns = [str(c).strip() for c in df.columns]
        _assert_required_cols(df, filename)
        if "Family_Income" not in df.columns:
            df["Family_Income"] = 0
        else:
            df["Family_Income"] = df["Family_Income"].fillna(0)
        return df, "csv", None

    # Excel — search sheets
    file_bytes = file.read()
    xls = pd.ExcelFile(io.BytesIO(file_bytes))

    chosen_sheet = None
    chosen_df    = None

    for sheet in xls.sheet_names:
        df = xls.parse(sheet)
        df.columns = [str(c).strip() for c in df.columns]
        if all(c in df.columns for c in REQUIRED_COLS):
            chosen_sheet = sheet
            chosen_df    = df
            break

    if chosen_df is None:
        # Build a useful error: show what columns each sheet actually has
        sheet_info = []
        for sheet in xls.sheet_names:
            cols = [str(c).strip() for c in xls.parse(sheet).columns.tolist()]
            missing = [c for c in REQUIRED_COLS if c not in cols]
            sheet_info.append(f"  • Sheet '{sheet}': missing [{', '.join(missing)}]")
        raise ValueError(
            f"Required columns not found in any sheet of '{filename}'.\n" +
            "\n".join(sheet_info) +
            f"\n\nRequired columns: {', '.join(REQUIRED_COLS)}"
        )

    if "Family_Income" not in chosen_df.columns:
        chosen_df["Family_Income"] = 0
    else:
        chosen_df["Family_Income"] = chosen_df["Family_Income"].fillna(0)

    return chosen_df, "excel", chosen_sheet


def _assert_required_cols(df, filename):
    missing = [c for c in REQUIRED_COLS if c not in df.columns]
    if missing:
        raise ValueError(
            f"Required columns not found in '{filename}': {', '.join(missing)}.\n"
            f"File has columns: {', '.join(df.columns.tolist())}\n"
            f"Required: {', '.join(REQUIRED_COLS)}"
        )


def run_predictions(df):
    results = [predict_loan(row.to_dict()) for _, row in df.iterrows()]
    out = df.copy()
    for key in ["Total_Income", "EMI", "EMI_to_Income", "Loan_Status", "Reason"]:
        out[key] = [r[key] for r in results]
    return out, results


def build_output_file(result_df, file_type, original_filename):
    """
    Serialize result_df to BytesIO.
    Returns (buffer, mimetype, download_name).
    """
    buf  = io.BytesIO()
    name = result_filename(os.path.basename(original_filename))

    if file_type == "csv":
        result_df.to_csv(buf, index=False)
        buf.seek(0)
        return buf, "text/csv", name
    else:
        result_df.to_excel(buf, index=False, engine="openpyxl")
        buf.seek(0)
        return buf, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", name


# ── Routes ───────────────────────────────────────────────────────────────────

@app.route("/predict-single", methods=["POST"])
def predict_single():
    data   = request.get_json()
    result = predict_loan(data)
    return jsonify(result)


@app.route("/predict-bulk", methods=["POST"])
def predict_bulk():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file     = request.files["file"]
    filename = file.filename

    try:
        df, ftype, sheet = read_uploaded_file(file, filename)
        result_df, results = run_predictions(df)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Unexpected error: {str(e)}"}), 500

    return jsonify({
        "preview":       result_df.to_dict(orient="records"),
        "total":         len(results),
        "approved":      sum(1 for r in results if r["Loan_Status"] == "Approved"),
        "rejected":      sum(1 for r in results if r["Loan_Status"] == "Rejected"),
        "file_type":     ftype,
        "result_filename": result_filename(os.path.basename(filename)),
    })


@app.route("/download-bulk", methods=["POST"])
def download_bulk():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file     = request.files["file"]
    filename = file.filename

    try:
        df, ftype, sheet   = read_uploaded_file(file, filename)
        result_df, _       = run_predictions(df)
        buf, mimetype, name = build_output_file(result_df, ftype, filename)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Unexpected error: {str(e)}"}), 500

    return send_file(buf, mimetype=mimetype, as_attachment=True, download_name=name)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
