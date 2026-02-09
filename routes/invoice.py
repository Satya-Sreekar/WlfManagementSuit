from flask import Blueprint, render_template, request, send_file, flash, redirect, url_for
from datetime import datetime, timedelta
from utils.jwt_auth import jwt_required
import docx2pdf
from docx import Document
from docx.shared import Pt
from io import BytesIO
from extensions import mysql
import sys
import subprocess
import os

invoice_bp = Blueprint('invoice_bp', __name__)

def generate_invoice(data):
    doc = Document("static/invoice_templates/" + data["file_name"])
    # Example of updating a paragraph
    for para in doc.paragraphs:
        if "Grand Total:" in para.text:
            para.text = f"Grand Total: Rupees {data['grand_total_text']} Rs.{data['grand_total']}/-"

    table1 = doc.tables[0]
    invoice_date = datetime.strptime(data["invoice_date"], "%Y-%m-%d").strftime("%B %d, %Y")
    table1.rows[1].cells[0].text = invoice_date
    run = table1.rows[1].cells[0].paragraphs[0].runs[0]
    run.font.size = Pt(16)

    table1.rows[1].cells[1].text = f"INVOICE#{data['invoice_number']}"
    run = table1.rows[1].cells[1].paragraphs[0].runs[0]
    run.font.size = Pt(16)

    table2 = doc.tables[1]
    invoice_date_obj = datetime.strptime(data["invoice_date"], "%Y-%m-%d")
    due_date = (invoice_date_obj + timedelta(days=14)).strftime("%B %d, %Y")
    table2.rows[1].cells[3].text = due_date

    table3 = doc.tables[2]
    new_row = table3.add_row()
    new_row.cells[0].text = "1"
    new_row.cells[1].text = data["billable_hours"]
    new_row.cells[2].text = f"Rs. {data['amount_per_hour']}"
    new_row.cells[3].text = data["start_date"]
    new_row.cells[4].text = data["end_date"]
    new_row.cells[5].text = f"Rs. {data['subtotal']}"

    table5 = doc.tables[4]
    table5.rows[0].cells[1].text = f"Rs. {data['subtotal']}"
    table5.rows[1].cells[1].text = f"Rs. {data['gst']}"
    table5.rows[2].cells[1].text = f"Rs. {data['grand_total']}"

    output_stream = BytesIO()
    doc.save(output_stream)
    output_stream.seek(0)
    return output_stream

def generate():
    form_data = request.form
    invoice_data = {
        "invoice_date": form_data.get("invoice_date"),
        "invoice_number": form_data.get("invoice_number"),
        "billable_hours": form_data.get("billable_hours"),
        "amount_per_hour": form_data.get("amount_per_hour"),
        "start_date": form_data.get("start_date"),
        "end_date": form_data.get("end_date"),
        "subtotal": form_data.get("subtotal"),
        "gst": form_data.get("gst"),
        "grand_total": form_data.get("grand_total"),
        "grand_total_text": form_data.get("grand_total_text"),
        "total_amount": form_data.get("total_amount"),
        "file_name": form_data.get("invoice_template"),
    }
    invoice_file = generate_invoice(invoice_data)

    # Save DOCX file
    file_name = f"invoices/invoice_{invoice_data['invoice_number']}.docx"
    os.makedirs('invoices', exist_ok=True)  # Ensure 'invoices' folder exists
    with open(file_name, "wb") as f:
        f.write(invoice_file.getvalue())
    return file_name

@invoice_bp.route('/ThinkInvoice')
@jwt_required
def ThinkInvoice():
    return render_template('ThinkInvoice.html')

@invoice_bp.route('/reciept')
@jwt_required
def reciept():
    invoice_templates_folder = os.path.join('static', 'invoice_templates')
    invoice_templates = [
        {
            'full_name': f,
            'display_name': os.path.splitext(f)[0]
        }
        for f in os.listdir(invoice_templates_folder)
        if os.path.isfile(os.path.join(invoice_templates_folder, f)) and f.endswith('.docx')
    ]
    return render_template('invoice_form.html', invoice_templates=invoice_templates)

@invoice_bp.route('/generate', methods=['POST'])
@jwt_required
def pdf_download():
    file_name = generate()
    try:
        if sys.platform.startswith('win'):
            # Windows-specific conversion using docx2pdf
            import pythoncom
            pythoncom.CoInitialize()
            docx2pdf.convert(file_name)
            pythoncom.CoUninitialize()
        else:
            # Non-Windows: use LibreOffice headless conversion
            subprocess.run([
                'libreoffice', '--headless', '--convert-to', 'pdf', file_name,
                '--outdir', os.path.dirname(file_name)
            ], check=True)
    except Exception as e:
        flash(f"Error converting file: {e}", 'danger')
        return redirect(url_for('invoice_bp.reciept'))

    pdf_file_name = file_name.replace("docx", "pdf")
    return send_file(pdf_file_name, as_attachment=True)
