from flask import Blueprint, render_template, request, flash, redirect, url_for, jsonify
from extensions import mysql
from werkzeug.utils import secure_filename
from utils.jwt_auth import jwt_required, generate_token
import os

auth_bp = Blueprint('auth_bp', __name__)

@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    # #region agent log
    import json
    try:
        with open(r'd:\Work\ThinkOMega\Projects\Internal\ThinkEnterprise\.cursor\debug.log', 'a') as f:
            f.write(json.dumps({
                'sessionId': 'debug-session',
                'runId': 'run1',
                'hypothesisId': 'B',
                'location': 'routes/auth.py:11',
                'message': 'login endpoint called',
                'data': {
                    'method': request.method,
                    'content_type': request.content_type,
                    'is_json': request.is_json,
                    'has_form': 'username' in request.form,
                    'path': request.path
                },
                'timestamp': int(__import__('time').time() * 1000)
            }) + '\n')
    except: pass
    # #endregion
    if request.method == 'POST':
        # #region agent log
        try:
            with open(r'd:\Work\ThinkOMega\Projects\Internal\ThinkEnterprise\.cursor\debug.log', 'a') as f:
                f.write(json.dumps({
                    'sessionId': 'debug-session',
                    'runId': 'run1',
                    'hypothesisId': 'C',
                    'location': 'routes/auth.py:13',
                    'message': 'login POST received',
                    'data': {
                        'is_json': request.is_json,
                        'content_type': request.content_type,
                        'form_keys': list(request.form.keys()) if request.form else [],
                        'json_data': request.get_json(silent=True)
                    },
                    'timestamp': int(__import__('time').time() * 1000)
                }) + '\n')
        except: pass
        # #endregion
        # Handle both form data and JSON
        if request.is_json:
            data = request.get_json()
            username = data.get('username')
            role = data.get('role')
            password = data.get('password')
        else:
            username = request.form.get('username')
            role = request.form.get('role')
            password = request.form.get('password')

        cursor = mysql.connection.cursor()
        # Not sure if you intended to do this: cursor.execute('SELECT * FROM staff')
        # Keeping just the relevant SELECT:
        cursor.execute(
            "SELECT id, username, role, password FROM staff WHERE username = %s AND role = %s",
            (username, role)
        )
        user = cursor.fetchone()

        if user and user[3] == password:
            user_id = user[0]
            username = user[1]
            role = user[2]
            
            # Generate JWT token
            token = generate_token(user_id, username, role)
            
            cursor.execute(
                "INSERT INTO attendance (staff_id, checkin_time) VALUES (%s, NOW())",
                [user_id]
            )
            mysql.connection.commit()
            cursor.close()
            
            # Return JSON for API requests, redirect for web requests
            if request.is_json:
                return jsonify({
                    'success': True,
                    'data': {
                        'token': token,
                        'user': {
                            'id': user_id,
                            'username': username,
                            'role': role
                        }
                    },
                    'message': 'Login successful'
                }), 200
            
            flash('Login successful and checked in!', 'success')
            # Store JWT token in cookie for web requests
            from flask import make_response
            response = make_response(redirect(url_for('main_bp.index')))
            # Set cookie with token (httpOnly=True for security, max_age=3600 seconds = 1 hour)
            response.set_cookie('jwt_token', token, max_age=3600, httponly=True, samesite='Lax')
            return response
        else:
            if request.is_json:
                from flask import jsonify
                return jsonify({
                    'success': False,
                    'data': None,
                    'message': 'Invalid credentials'
                }), 401
            flash('Invalid credentials.', 'danger')

    return render_template('login.html')

@auth_bp.route('/logout')
@jwt_required
def logout():
    user = request.current_user
    cursor = mysql.connection.cursor()
    cursor.execute("""
        UPDATE attendance
        SET checkout_time = NOW()
        WHERE staff_id = %s AND checkout_time IS NULL
        ORDER BY checkin_time DESC LIMIT 1
    """, [user['id']])
    mysql.connection.commit()
    cursor.close()

    flash('Logged out successfully and checked out!', 'success')
    # Clear JWT token cookie
    from flask import make_response
    response = make_response(redirect(url_for('auth_bp.login')))
    response.set_cookie('jwt_token', '', max_age=0, httponly=True, samesite='Lax')
    return response

@auth_bp.route('/profile', methods=['GET', 'POST'])
@jwt_required
def profile():
    user = request.current_user
    cursor = mysql.connection.cursor()
    cursor.execute("""
        SELECT s.id, s.name, s.username, s.email, s.phone, s.position,
               d.name AS department, r.name AS reportee, s.profile_picture
        FROM staff s
        LEFT JOIN department d ON s.department = d.id
        LEFT JOIN staff r ON s.reportee = r.id
        WHERE s.id = %s
    """, [user['id']])
    user = cursor.fetchone()

    if not user:
        flash('User not found!', 'danger')
        return redirect(url_for('auth_bp.login'))

    user_data = {
        'id': user[0],
        'name': user[1],
        'username': user[2],
        'email': user[3],
        'phone': user[4],
        'position': user[5],
        'department': user[6],
        'reportee': user[7],
        'profile_picture': user[8]
    }

    if request.method == 'POST':
        name = request.form['name']
        phone = request.form['phone']
        profile_picture = None

        if 'profile_picture' in request.files:
            file = request.files['profile_picture']
            if file and file.filename != '':
                allowed_extensions = {'png', 'jpg', 'jpeg'}
                file_extension = file.filename.rsplit('.', 1)[-1].lower()
                if file_extension not in allowed_extensions:
                    flash('Invalid file type! Only PNG, JPG, and JPEG are allowed.', 'danger')
                    return redirect(url_for('auth_bp.profile'))

                filename = f"{user['id']}_{secure_filename(file.filename)}"
                filepath = os.path.join(
                    # If your app.config['UPLOAD_FOLDER'] is "static/uploads", then:
                    'static', 'uploads', filename
                )
                file.save(filepath)
                profile_picture = f"uploads/{filename}"

        if profile_picture:
            cursor.execute("""
                UPDATE staff
                SET name = %s, phone = %s, profile_picture = %s
                WHERE id = %s
            """, (name, phone, profile_picture, user['id']))
        else:
            cursor.execute("""
                UPDATE staff
                SET name = %s, phone = %s
                WHERE id = %s
            """, (name, phone, user['id']))

        mysql.connection.commit()
        flash('Profile updated successfully!', 'success')
        return redirect(url_for('auth_bp.profile'))

    return render_template('profile.html', user=user_data)
