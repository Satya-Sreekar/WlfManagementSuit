from flask import Blueprint, render_template, request, redirect, url_for, flash
from extensions import mysql
from datetime import datetime, timedelta
from utils.jwt_auth import jwt_required
import pandas as pd
import os

transactions_bp = Blueprint('transactions_bp', __name__)

def format_number_indian(number):
    """Format a float in Indian style with commas and optional decimal part."""
    integer_part, _, decimal_part = f"{number:.2f}".partition(".")
    integer_formatted = str(integer_part)[::-1]
    formatted = []
    for i, digit in enumerate(integer_formatted):
        if i > 2 and (i - 3) % 2 == 0:
            formatted.append(',')
        formatted.append(digit)
    integer_with_commas = ''.join(formatted[::-1])
    if decimal_part != "00":
        return f"{integer_with_commas}.{decimal_part}"
    return integer_with_commas

def format_category(category):
    """Capitalize the first letter of each word in the category."""
    return ' '.join(word.capitalize() for word in category.split())

@transactions_bp.route('/ThinkTransactions')
@jwt_required
def transactions():
    cur = mysql.connection.cursor()

    # Total financial data
    cur.execute("SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Income'")
    total_income_val = cur.fetchone()[0]

    cur.execute("SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Expense'")
    total_expense_val = cur.fetchone()[0]

    balance_val = total_income_val - total_expense_val

    total_income = format_number_indian(total_income_val)
    total_expense = format_number_indian(total_expense_val)
    balance = format_number_indian(balance_val)

    # Current Year
    current_year = datetime.now().year
    cur.execute(f"SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Income' AND YEAR(date) = {current_year}")
    current_year_income_val = cur.fetchone()[0]
    cur.execute(f"SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Expense' AND YEAR(date) = {current_year}")
    current_year_expense_val = cur.fetchone()[0]
    current_year_balance_val = current_year_income_val - current_year_expense_val

    current_year_income = format_number_indian(current_year_income_val)
    current_year_expense = format_number_indian(current_year_expense_val)
    current_year_balance = format_number_indian(current_year_balance_val)

    # Previous Year
    previous_year = current_year - 1
    cur.execute(f"SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Income' AND YEAR(date) = {previous_year}")
    previous_year_income_val = cur.fetchone()[0]
    cur.execute(f"SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Expense' AND YEAR(date) = {previous_year}")
    previous_year_expense_val = cur.fetchone()[0]
    previous_year_balance_val = previous_year_income_val - previous_year_expense_val

    previous_year_income = format_number_indian(previous_year_income_val)
    previous_year_expense = format_number_indian(previous_year_expense_val)
    previous_year_balance = format_number_indian(previous_year_balance_val)

    # Current Month
    current_month = datetime.now().month
    cur.execute(f"""
        SELECT IFNULL(SUM(amount), 0) FROM transactions
        WHERE type = 'Income' AND YEAR(date) = {current_year} AND MONTH(date) = {current_month}
    """)
    current_month_income_val = cur.fetchone()[0]

    cur.execute(f"""
        SELECT IFNULL(SUM(amount), 0) FROM transactions
        WHERE type = 'Expense' AND YEAR(date) = {current_year} AND MONTH(date) = {current_month}
    """)
    current_month_expense_val = cur.fetchone()[0]

    current_month_balance_val = current_month_income_val - current_month_expense_val

    current_month_income = format_number_indian(current_month_income_val)
    current_month_expense = format_number_indian(current_month_expense_val)
    current_month_balance = format_number_indian(current_month_balance_val)

    # Previous Month
    first_day_current_month = datetime.now().replace(day=1)
    last_day_previous_month = first_day_current_month - timedelta(days=1)
    previous_month_year = last_day_previous_month.year
    previous_month = last_day_previous_month.month

    cur.execute(f"""
        SELECT IFNULL(SUM(amount), 0) FROM transactions
        WHERE type = 'Income' AND YEAR(date) = {previous_month_year} AND MONTH(date) = {previous_month}
    """)
    previous_month_income_val = cur.fetchone()[0]

    cur.execute(f"""
        SELECT IFNULL(SUM(amount), 0) FROM transactions
        WHERE type = 'Expense' AND YEAR(date) = {previous_month_year} AND MONTH(date) = {previous_month}
    """)
    previous_month_expense_val = cur.fetchone()[0]

    previous_month_balance_val = previous_month_income_val - previous_month_expense_val

    previous_month_income = format_number_indian(previous_month_income_val)
    previous_month_expense = format_number_indian(previous_month_expense_val)
    previous_month_balance = format_number_indian(previous_month_balance_val)

    cur.close()

    return render_template(
        'ThinkTransactions.html',
        total_income=total_income,
        total_expense=total_expense,
        balance=balance,
        current_year_income=current_year_income,
        current_year_expense=current_year_expense,
        current_year_balance=current_year_balance,
        previous_year_income=previous_year_income,
        previous_year_expense=previous_year_expense,
        previous_year_balance=previous_year_balance,
        current_month_income=current_month_income,
        current_month_expense=current_month_expense,
        current_month_balance=current_month_balance,
        previous_month_income=previous_month_income,
        previous_month_expense=previous_month_expense,
        previous_month_balance=previous_month_balance,
    )

@transactions_bp.route('/add', methods=["GET", "POST"])
@jwt_required
def add_entry():
    if request.method == "POST":
        type_ = request.form["type"]
        category = format_category(request.form["category"])
        amount = float(request.form["amount"])
        date = request.form["date"]
        description = request.form.get("description", "")

        cur = mysql.connection.cursor()
        cur.execute("""
            INSERT INTO transactions (type, category, amount, date, description)
            VALUES (%s, %s, %s, %s, %s)
        """, (type_, category, amount, date, description))

        # If the category is new, you might insert it into a separate categories table (if needed)
        # This logic is up to you; omitted if category table not strictly required
        # Just an example:
        cur.execute("SELECT DISTINCT category FROM transactions WHERE category = %s", (category,))
        if not cur.fetchone():
            cur.execute("INSERT INTO categories (name) VALUES (%s)", (category,))

        mysql.connection.commit()
        cur.close()

        flash('Transaction added successfully!', 'success')
        return redirect(url_for("main_bp.index"))
    return render_template("add_entry.html")

@transactions_bp.route('/view')
@jwt_required
def view_entries():
    page = request.args.get('page', 1, type=int)
    per_page = 10
    offset = (page - 1) * per_page

    sort_by = request.args.get('sort_by', 'date')
    sort_order = request.args.get('sort_order', 'desc')

    valid_columns = ['id', 'type', 'category', 'amount', 'date']
    if sort_by not in valid_columns:
        sort_by = 'date'
    sort_order = 'asc' if sort_order == 'asc' else 'desc'

    cur = mysql.connection.cursor()
    cur.execute("SELECT COUNT(*) FROM transactions")
    total_entries = cur.fetchone()[0]
    total_pages = (total_entries + per_page - 1) // per_page

    if page < 1 or page > total_pages:
        flash('Invalid page number!', 'danger')
        return redirect(url_for('transactions_bp.view_entries', page=1))

    cur.execute(f"""
        SELECT * FROM transactions
        ORDER BY {sort_by} {sort_order}
        LIMIT %s OFFSET %s
    """, (per_page, offset))
    transactions = cur.fetchall()
    cur.close()

    formatted_transactions = []
    for t in transactions:
        # t -> (id, type, category, amount, date, description)
        tid, ttype, category, amount, date_, desc = t
        # Format date as DD-MM-YYYY
        formatted_date = datetime.strptime(str(date_), "%Y-%m-%d").strftime("%d-%m-%Y")
        formatted_amount = format_number_indian(amount)
        formatted_transactions.append(
            (tid, ttype, category, formatted_amount, formatted_date, desc)
        )

    return render_template(
        "view_entries.html",
        transactions=formatted_transactions,
        page=page,
        total_pages=total_pages,
        sort_by=sort_by,
        sort_order=sort_order
    )

@transactions_bp.route('/edit/<int:transaction_id>', methods=["GET", "POST"])
@jwt_required
def edit_transaction(transaction_id):
    cur = mysql.connection.cursor()
    if request.method == "POST":
        type_ = request.form["type"]
        category = request.form["category"]
        amount = float(request.form["amount"])
        date = request.form["date"]
        description = request.form.get("description", "")

        cur.execute("""
            UPDATE transactions
            SET type=%s, category=%s, amount=%s, date=%s, description=%s
            WHERE id=%s
        """, (type_, category, amount, date, description, transaction_id))
        mysql.connection.commit()
        cur.close()
        flash('Transaction updated successfully!', 'success')
        return redirect(url_for("transactions_bp.view_entries"))

    # GET: show form
    cur.execute("SELECT * FROM transactions WHERE id=%s", (transaction_id,))
    transaction = cur.fetchone()
    cur.close()

    if not transaction:
        flash('Transaction not found!', 'danger')
        return redirect(url_for("transactions_bp.view_entries"))

    return render_template("edit_transaction.html", transaction=transaction)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in {'xls', 'xlsx'}

@transactions_bp.route('/import', methods=["GET", "POST"])
@jwt_required
def import_transactions():
    if request.method == "POST":
        if 'file' not in request.files:
            flash('No file part', 'danger')
            return redirect(request.url)
        file = request.files['file']
        if file.filename == '':
            flash('No selected file', 'danger')
            return redirect(request.url)
        if file and allowed_file(file.filename):
            filepath = os.path.join('static', 'uploads', file.filename)
            file.save(filepath)
            try:
                data = pd.read_excel(filepath)
                required_columns = ['Description', 'Date', 'Expense', 'Income', 'Closing Balance']
                if not all(col in data.columns for col in required_columns):
                    flash('Invalid file format. Ensure the headings are correct.', 'danger')
                    return redirect(request.url)

                cur = mysql.connection.cursor()
                for _, row in data.iterrows():
                    description = row['Description']
                    date_val = row['Date']
                    expense = row['Expense'] if not pd.isna(row['Expense']) else 0
                    income = row['Income'] if not pd.isna(row['Income']) else 0
                    if expense > 0:
                        type_ = 'Expense'
                        amount = expense
                    elif income > 0:
                        type_ = 'Income'
                        amount = income
                    else:
                        continue
                    cur.execute("""
                        INSERT INTO transactions (type, category, amount, date, description)
                        VALUES (%s, %s, %s, %s, %s)
                    """, (type_, 'Imported', amount, date_val, description))
                mysql.connection.commit()
                cur.close()

                flash('Transactions imported successfully!', 'success')
            except Exception as e:
                flash(f'Error processing file: {str(e)}', 'danger')
            finally:
                os.remove(filepath)
            return redirect(url_for('main_bp.index'))
    return render_template('import.html')
