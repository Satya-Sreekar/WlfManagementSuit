from flask import Blueprint, render_template, request, redirect, url_for, flash
from extensions import mysql
from utils.jwt_auth import jwt_required

staff_bp = Blueprint('staff_bp', __name__)

@staff_bp.route('/ThinkStaff')
@jwt_required
def ThinkStaff():
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT COUNT(*) FROM staff")
    total_staff = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(DISTINCT staff_id) FROM attendance WHERE DATE(checkin_time) = CURDATE()")
    checked_in_today = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(id) FROM department")
    department_count = cursor.fetchone()[0]
    cursor.close()

    return render_template('ThinkStaff.html',
                           total_staff=total_staff, 
                           present_today=checked_in_today,
                           department_count=department_count)

@staff_bp.route('/mannage_staff')
@jwt_required
def mannage_staff():
    cursor = mysql.connection.cursor()
    cursor.execute("""
        SELECT s.id, s.name, s.position, d.name AS department
        FROM staff s LEFT JOIN department d ON s.department = d.id
    """)
    staff_list = cursor.fetchall()
    cursor.close()
    return render_template('mannage_staff.html', staff_list=staff_list)

@staff_bp.route('/onboard', methods=['GET'])
@jwt_required
def onboard():
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT id, name FROM staff")
    staff_list = cursor.fetchall()
    cursor.execute("SELECT id, name FROM department")
    department_list = cursor.fetchall()
    cursor.close()
    return render_template('onboard.html', staff_list=staff_list, department_list=department_list)

@staff_bp.route('/add_staff', methods=['POST'])
@jwt_required
def add_staff():
    name = request.form['name']
    department = request.form['department']
    reportee = request.form['reportee']
    email = request.form['email']
    position = request.form['position']
    username = request.form['username']

    if name and department and reportee and email:
        cursor = mysql.connection.cursor()
        # Set default password to "password"
        default_password = 'password'
        # Set default role to "staff"
        default_role = 'staff'
        cursor.execute("""
            INSERT INTO staff (name, department, reportee, email, position, username, password, role)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (name, department, reportee, email, position, username, default_password, default_role))
        mysql.connection.commit()
        cursor.close()
        flash('Staff added successfully!', 'success')
    else:
        flash('Please fill in all fields.', 'danger')
    return redirect(url_for('staff_bp.mannage_staff'))

@staff_bp.route('/edit_staff/<int:staff_id>', methods=['GET', 'POST'])
@jwt_required
def edit_staff(staff_id):
    cursor = mysql.connection.cursor()
    if request.method == 'POST':
        name = request.form['name']
        department = request.form['department']
        email = request.form['email']
        reportee = request.form['reportee']
        position = request.form['position']
        username = request.form['username']

        cursor.execute("""
            UPDATE staff
            SET name=%s, department=%s, email=%s, reportee=%s, position=%s, username=%s
            WHERE id=%s
        """, (name, department, email, reportee, position, username, staff_id))
        mysql.connection.commit()
        cursor.close()

        flash('Staff updated successfully!', 'success')
        return redirect(url_for('staff_bp.mannage_staff'))

    # GET request: show the edit form
    cursor.execute("SELECT * FROM staff WHERE id = %s", [staff_id])
    staff = cursor.fetchone()

    cursor.execute("SELECT id, name FROM staff")
    staff_list = cursor.fetchall()
    cursor.execute("SELECT id, name FROM department")
    department_list = cursor.fetchall()
    cursor.close()

    return render_template('edit_staff.html',
                           staff=staff,
                           staff_list=staff_list,
                           department_list=department_list)

@staff_bp.route('/delete_staff/<int:staff_id>')
@jwt_required
def delete_staff(staff_id):
    cursor = mysql.connection.cursor()
    cursor.execute("DELETE FROM staff WHERE id = %s", [staff_id])
    mysql.connection.commit()
    cursor.close()
    flash('Staff deleted successfully!', 'success')
    return redirect(url_for('staff_bp.mannage_staff'))

@staff_bp.route('/company_hierarchy')
@jwt_required
def company_hierarchy():
    cursor = mysql.connection.cursor()
    # Get all departments
    cursor.execute("SELECT id, name FROM department")
    departments = cursor.fetchall()
    
    trees = []
    for dept_id, dept_name in departments:
        # Build hierarchy tree for each department
        # Get all staff in this department
        cursor.execute("""
            SELECT id, name, position, reportee, department
            FROM staff
            WHERE department = %s
        """, (dept_id,))
        staff_members = cursor.fetchall()
        
        if not staff_members:
            continue
        
        # Build hierarchy levels
        # Level 1: Staff with no reportee (top level)
        level_1 = [s for s in staff_members if s[3] is None]
        
        # If no top-level staff, use all staff as level 1
        if not level_1:
            level_1 = staff_members
        
        # Build remaining levels based on reportee relationships
        tree = []
        tree.append([{'name': s[1], 'position': s[2], 'department': dept_name} for s in level_1])
        
        # Build subsequent levels
        processed = set(s[0] for s in level_1)
        current_level = level_1
        
        while current_level:
            next_level = []
            for manager in current_level:
                manager_id = manager[0]
                # Find staff who report to this manager
                for staff_member in staff_members:
                    if staff_member[3] == manager_id and staff_member[0] not in processed:
                        next_level.append(staff_member)
                        processed.add(staff_member[0])
            
            if next_level:
                tree.append([{'name': s[1], 'position': s[2], 'department': dept_name} for s in next_level])
            current_level = next_level
        
        if tree:
            trees.append(tree)
    
    cursor.close()
    return render_template('hierarchy.html', trees=trees)

@staff_bp.route('/department')
@jwt_required
def department():
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT id, name FROM department")
    department_list = cursor.fetchall()
    cursor.close()
    return render_template('departments.html', department_list=department_list)

@staff_bp.route('/add_department', methods=['POST'])
@jwt_required
def add_department():
    department_name = request.form.get('department_name')
    if department_name:
        cursor = mysql.connection.cursor()
        cursor.execute("INSERT INTO department (name) VALUES (%s)", (department_name,))
        mysql.connection.commit()
        cursor.close()
        flash('Department added successfully!', 'success')
    else:
        flash('Please provide a department name.', 'danger')
    return redirect(url_for('staff_bp.department'))