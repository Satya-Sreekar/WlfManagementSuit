from flask import Blueprint, render_template, request, redirect, url_for, flash
from extensions import mysql
from datetime import datetime, timedelta
from utils.jwt_auth import jwt_required

attendance_bp = Blueprint('attendance_bp', __name__)

@attendance_bp.route('/attendence')
@jwt_required
def attendence():
    cursor = mysql.connection.cursor()
    cursor.execute("""
        SELECT s.id, s.name, d.name AS department,
            CASE 
                WHEN (SELECT COUNT(*) FROM attendance a WHERE a.staff_id = s.id AND a.checkout_time IS NULL) > 0 
                THEN 'checked_in'
                ELSE 'checked_out'
            END AS attendance_status
        FROM staff s
        LEFT JOIN department d ON s.department = d.id
    """)
    staff_list = cursor.fetchall()
    cursor.close()
    return render_template('attendence.html', staff_list=staff_list)

@attendance_bp.route('/checkin/<int:staff_id>', methods=['POST'])
@jwt_required
def checkin(staff_id):
    cursor = mysql.connection.cursor()
    cursor.execute("INSERT INTO attendance (staff_id, checkin_time) VALUES (%s, NOW())", [staff_id])
    mysql.connection.commit()
    cursor.close()
    flash('Staff checked in successfully!', 'success')
    return redirect(url_for('attendance_bp.attendence'))

@attendance_bp.route('/checkout/<int:staff_id>', methods=['POST'])
@jwt_required
def checkout(staff_id):
    cursor = mysql.connection.cursor()
    cursor.execute("""
        UPDATE attendance
        SET checkout_time = NOW()
        WHERE staff_id = %s AND checkout_time IS NULL
        ORDER BY checkin_time DESC LIMIT 1
    """, [staff_id])
    mysql.connection.commit()
    cursor.close()
    flash('Staff checked out successfully!', 'success')
    return redirect(url_for('attendance_bp.attendence'))

@attendance_bp.route('/summary')
@jwt_required
def summary():
    period = request.args.get('period', 'daily')
    selected_date_str = request.args.get('date')
    try:
        selected_date = datetime.strptime(selected_date_str, '%Y-%m-%d').date() if selected_date_str else datetime.now().date()
    except (ValueError, TypeError):
        selected_date = datetime.now().date()

    cursor = mysql.connection.cursor()
    cursor.execute("SELECT MIN(DATE(checkin_time)), MAX(DATE(checkin_time)) FROM attendance")
    min_date, max_date = cursor.fetchone()
    if not min_date or not max_date:
        min_date = max_date = None

    if period == 'daily':
        cursor.execute("""
            SELECT staff.name,
                   MIN(attendance.checkin_time) AS first_checkin,
                   MAX(attendance.checkout_time) AS last_checkout,
                   TIMEDIFF(MAX(attendance.checkout_time), MIN(attendance.checkin_time)) AS effective_hours
            FROM attendance
            JOIN staff ON attendance.staff_id = staff.id
            WHERE DATE(attendance.checkin_time) = %s
            GROUP BY staff.id
        """, [selected_date])
        summary_data = cursor.fetchall()
        cursor.close()

        previous_date = (selected_date - timedelta(days=1)) if min_date and selected_date > min_date else None
        next_date = (selected_date + timedelta(days=1)) if max_date and selected_date < max_date and selected_date < datetime.now().date() else None

        return render_template(
            'summary.html',
            summary_data=summary_data,
            period='daily',
            selected_date=selected_date,
            previous_date=previous_date,
            next_date=next_date,
            min_date=min_date,
            max_date=max_date,
            timedelta=timedelta
        )

    elif period == 'weekly':
        week_start = selected_date - timedelta(days=selected_date.weekday())
        week_end = week_start + timedelta(days=6)

        cursor.execute("""
            SELECT staff.name, DATE(attendance.checkin_time) AS day,
                   MIN(attendance.checkin_time) AS first_checkin,
                   MAX(attendance.checkout_time) AS last_checkout,
                   TIMEDIFF(MAX(attendance.checkout_time), MIN(attendance.checkin_time)) AS effective_hours
            FROM attendance
            JOIN staff ON attendance.staff_id = staff.id
            WHERE DATE(attendance.checkin_time) BETWEEN %s AND %s
            GROUP BY staff.id, day
        """, (week_start, week_end))
        weekly_data = cursor.fetchall()
        cursor.close()

        summary_data = {}
        for staff_name, day, first_checkin, last_checkout, effective_hours in weekly_data:
            if staff_name not in summary_data:
                summary_data[staff_name] = {
                    week_start + timedelta(days=i): {
                        'status': 'absent',
                        'first_checkin': None,
                        'last_checkout': None,
                        'effective_hours': None
                    } for i in range(7)
                }
            summary_data[staff_name][day] = {
                'status': 'present',
                'first_checkin': first_checkin,
                'last_checkout': last_checkout,
                'effective_hours': effective_hours
            }

        previous_week = (week_start - timedelta(weeks=1)) if min_date and week_start > min_date else None
        next_week = (week_start + timedelta(weeks=1)) if max_date and week_start + timedelta(weeks=1) <= datetime.now().date() else None

        return render_template(
            'summary.html',
            summary_data=summary_data,
            period='weekly',
            week_start=week_start,
            week_end=week_end,
            previous_week=previous_week,
            next_week=next_week,
            min_date=min_date,
            max_date=max_date,
            timedelta=timedelta
        )
