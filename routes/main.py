from flask import Blueprint, render_template
from extensions import mysql
from datetime import datetime
from utils.jwt_auth import jwt_required

main_bp = Blueprint('main_bp', __name__)

@main_bp.route('/')
@jwt_required
def index():
    cur = mysql.connection.cursor()
    
    # Staff count
    cur.execute("SELECT COUNT(*) FROM staff")
    total_staff = cur.fetchone()[0]

    # Staff checked in today
    cur.execute("SELECT COUNT(DISTINCT staff_id) FROM attendance WHERE DATE(checkin_time) = CURDATE()")
    checked_in_today = cur.fetchone()[0]

    # Department count
    cur.execute("SELECT COUNT(id) FROM department")
    department_count = cur.fetchone()[0]

    cur.close()

    return render_template(
        'index.html',
        total_staff=total_staff,
        present_today=checked_in_today,
        department_count=department_count,
    )
