from flask import Blueprint, jsonify, request
from extensions import mysql
from datetime import datetime, timedelta, date
from utils.jwt_auth import jwt_required, generate_token

api_bp = Blueprint('api_bp', __name__, url_prefix='/api')

# ==================== Authentication API Endpoints ====================

@api_bp.route('/login', methods=['POST'])
def api_login():
    """
    Login via API
    ---
    tags:
      - Authentication
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - username
            - password
            - role
          properties:
            username:
              type: string
            password:
              type: string
            role:
              type: string
              enum: [admin, staff]
    responses:
      200:
        description: Login successful
        schema:
          type: object
          properties:
            success:
              type: boolean
            data:
              type: object
              properties:
                token:
                  type: string
                  description: JWT Bearer token to use in Authorization header
                user:
                  type: object
                  properties:
                    id:
                      type: integer
                    username:
                      type: string
                    role:
                      type: string
            message:
              type: string
      401:
        description: Invalid credentials
    """
    # #region agent log
    import json
    try:
        with open(r'd:\Work\ThinkOMega\Projects\Internal\ThinkEnterprise\.cursor\debug.log', 'a') as f:
            f.write(json.dumps({
                'sessionId': 'debug-session',
                'runId': 'run1',
                'hypothesisId': 'E',
                'location': 'routes/api.py:api_login',
                'message': 'API login endpoint called',
                'data': {
                    'is_json': request.is_json,
                    'content_type': request.content_type,
                    'has_data': bool(request.get_json(silent=True))
                },
                'timestamp': int(__import__('time').time() * 1000)
            }) + '\n')
    except: pass
    # #endregion
    
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'data': None,
                'message': 'JSON data required'
            }), 400
        
        username = data.get('username')
        password = data.get('password')
        role = data.get('role')
        
        if not all([username, password, role]):
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Missing required fields: username, password, role'
            }), 400
        
        cursor = mysql.connection.cursor()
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
            
            # Check if already checked in
            cursor.execute(
                "SELECT id FROM attendance WHERE staff_id = %s AND checkout_time IS NULL",
                [user_id]
            )
            if not cursor.fetchone():
                cursor.execute(
                    "INSERT INTO attendance (staff_id, checkin_time) VALUES (%s, NOW())",
                    [user_id]
                )
                mysql.connection.commit()
            cursor.close()
            
            # #region agent log
            try:
                with open(r'd:\Work\ThinkOMega\Projects\Internal\ThinkEnterprise\.cursor\debug.log', 'a') as f:
                    f.write(json.dumps({
                        'sessionId': 'debug-session',
                        'runId': 'run1',
                        'hypothesisId': 'E',
                        'location': 'routes/api.py:api_login',
                        'message': 'API login successful',
                        'data': {
                            'user_id': user_id,
                            'username': username
                        },
                        'timestamp': int(__import__('time').time() * 1000)
                    }) + '\n')
            except: pass
            # #endregion
            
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
        else:
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Invalid credentials'
            }), 401
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/logout', methods=['POST'])
@jwt_required
def api_logout():
    """
    Logout via API
    ---
    tags:
      - Authentication
    security:
      - jwtAuth: []
    responses:
      200:
        description: Logout successful
    """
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
    
    return jsonify({
        'success': True,
        'data': None,
        'message': 'Logout successful'
    }), 200

# ==================== Staff API Endpoints ====================

@api_bp.route('/staff', methods=['GET'])
@jwt_required
def get_staff():
    # #region agent log
    import json
    try:
        with open(r'd:\Work\ThinkOMega\Projects\Internal\ThinkEnterprise\.cursor\debug.log', 'a') as f:
            user = request.current_user
            f.write(json.dumps({
                'sessionId': 'debug-session',
                'runId': 'run1',
                'hypothesisId': 'D',
                'location': 'routes/api.py:11',
                'message': 'get_staff endpoint called',
                'data': {
                    'is_authenticated': True,
                    'user_id': user['id'] if user else None,
                    'path': request.path
                },
                'timestamp': int(__import__('time').time() * 1000)
            }) + '\n')
    except: pass
    # #endregion
    """
    Get all staff members
    ---
    tags:
      - Staff
    security:
      - jwtAuth: []
    responses:
      200:
        description: List of all staff members
        schema:
          type: object
          properties:
            success:
              type: boolean
            data:
              type: array
              items:
                type: object
                properties:
                  id:
                    type: integer
                  name:
                    type: string
                  email:
                    type: string
                  position:
                    type: string
                  department:
                    type: string
                  reportee:
                    type: integer
                    nullable: true
                  username:
                    type: string
            message:
              type: string
    """
    try:
        cursor = mysql.connection.cursor()
        cursor.execute("""
            SELECT s.id, s.name, s.email, s.position, s.username, s.reportee,
                   d.name AS department
            FROM staff s
            LEFT JOIN department d ON s.department = d.id
            ORDER BY s.id
        """)
        staff_list = cursor.fetchall()
        cursor.close()
        
        staff_data = []
        for staff in staff_list:
            staff_data.append({
                'id': staff[0],
                'name': staff[1],
                'email': staff[2],
                'position': staff[3],
                'username': staff[4],
                'reportee': staff[5],
                'department': staff[6]
            })
        
        return jsonify({
            'success': True,
            'data': staff_data,
            'message': 'Staff retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/staff/<int:staff_id>', methods=['GET'])
@jwt_required
def get_staff_by_id(staff_id):
    """
    Get staff member by ID
    ---
    tags:
      - Staff
    security:
      - jwtAuth: []
    parameters:
      - name: staff_id
        in: path
        type: integer
        required: true
        description: Staff member ID
    responses:
      200:
        description: Staff member details
        schema:
          type: object
          properties:
            success:
              type: boolean
            data:
              type: object
            message:
              type: string
      404:
        description: Staff member not found
    """
    try:
        cursor = mysql.connection.cursor()
        cursor.execute("""
            SELECT s.id, s.name, s.email, s.position, s.username, s.role, s.reportee, s.phone,
                   s.department, d.name AS department_name
            FROM staff s
            LEFT JOIN department d ON s.department = d.id
            WHERE s.id = %s
        """, [staff_id])
        staff = cursor.fetchone()
        cursor.close()
        
        if not staff:
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Staff member not found'
            }), 404
        
        staff_data = {
            'id': staff[0],
            'name': staff[1],
            'email': staff[2],
            'position': staff[3],
            'username': staff[4],
            'role': staff[5],
            'reportee': staff[6],
            'phone': staff[7],
            'department': staff[8],  # department ID
            'department_name': staff[9]  # department name for display
        }
        
        return jsonify({
            'success': True,
            'data': staff_data,
            'message': 'Staff member retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/staff', methods=['POST'])
@jwt_required
def create_staff():
    """
    Create a new staff member
    ---
    tags:
      - Staff
    security:
      - jwtAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - name
            - email
            - department
            - position
            - username
          properties:
            name:
              type: string
            email:
              type: string
            department:
              type: integer
            position:
              type: string
            username:
              type: string
            reportee:
              type: integer
              nullable: true
            phone:
              type: string
    responses:
      201:
        description: Staff member created successfully
      400:
        description: Invalid input data
    """
    try:
        data = request.get_json()
        
        if not data or not all(k in data for k in ['name', 'email', 'department', 'position', 'username']):
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Missing required fields: name, email, department, position, username'
            }), 400
        
        cursor = mysql.connection.cursor()
        # Set default password to "password" if not provided
        default_password = data.get('password', 'password')
        # Set default role to "staff" if not provided
        default_role = data.get('role', 'staff')
        cursor.execute("""
            INSERT INTO staff (name, email, department, position, username, password, role, reportee, phone)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            data['name'],
            data['email'],
            data['department'],
            data['position'],
            data['username'],
            default_password,
            default_role,
            data.get('reportee'),
            data.get('phone')
        ))
        mysql.connection.commit()
        new_id = cursor.lastrowid
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': {'id': new_id},
            'message': 'Staff member created successfully'
        }), 201
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/staff/<int:staff_id>', methods=['PUT'])
@jwt_required
def update_staff(staff_id):
    """
    Update staff member
    ---
    tags:
      - Staff
    security:
      - jwtAuth: []
    parameters:
      - name: staff_id
        in: path
        type: integer
        required: true
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            name:
              type: string
            email:
              type: string
            department:
              type: integer
            position:
              type: string
            username:
              type: string
            reportee:
              type: integer
            phone:
              type: string
    responses:
      200:
        description: Staff member updated successfully
      404:
        description: Staff member not found
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'data': None,
                'message': 'No data provided'
            }), 400
        
        cursor = mysql.connection.cursor()
        
        # Check if staff exists
        cursor.execute("SELECT id FROM staff WHERE id = %s", [staff_id])
        if not cursor.fetchone():
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Staff member not found'
            }), 404
        
        # Build update query dynamically
        update_fields = []
        values = []
        for field in ['name', 'email', 'department', 'position', 'username', 'role', 'reportee', 'phone']:
            if field in data:
                update_fields.append(f"{field} = %s")
                values.append(data[field])
        
        if not update_fields:
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'No valid fields to update'
            }), 400
        
        values.append(staff_id)
        query = f"UPDATE staff SET {', '.join(update_fields)} WHERE id = %s"
        cursor.execute(query, values)
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': {'id': staff_id},
            'message': 'Staff member updated successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/departments', methods=['GET'])
@jwt_required
def get_departments():
    """
    Get all departments
    ---
    tags:
      - Departments
    security:
      - jwtAuth: []
    responses:
      200:
        description: List of all departments
        schema:
          type: object
          properties:
            success:
              type: boolean
            data:
              type: array
              items:
                type: object
                properties:
                  id:
                    type: integer
                  name:
                    type: string
            message:
              type: string
    """
    try:
        cursor = mysql.connection.cursor()
        cursor.execute("SELECT id, name FROM department ORDER BY name")
        departments = cursor.fetchall()
        cursor.close()
        
        departments_data = []
        for dept in departments:
            departments_data.append({
                'id': dept[0],
                'name': dept[1]
            })
        
        return jsonify({
            'success': True,
            'data': departments_data,
            'message': 'Departments retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/departments', methods=['POST'])
@jwt_required
def create_department():
    """
    Create a new department
    ---
    tags:
      - Departments
    security:
      - jwtAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - name
          properties:
            name:
              type: string
    responses:
      201:
        description: Department created successfully
      400:
        description: Invalid input data
    """
    try:
        data = request.get_json()
        
        if not data or 'name' not in data or not data['name'].strip():
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Department name is required'
            }), 400
        
        cursor = mysql.connection.cursor()
        cursor.execute("INSERT INTO department (name) VALUES (%s)", (data['name'].strip(),))
        mysql.connection.commit()
        new_id = cursor.lastrowid
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': {'id': new_id, 'name': data['name'].strip()},
            'message': 'Department created successfully'
        }), 201
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/departments/<int:department_id>', methods=['DELETE'])
@jwt_required
def delete_department(department_id):
    """
    Delete department
    ---
    tags:
      - Departments
    security:
      - jwtAuth: []
    parameters:
      - name: department_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Department deleted successfully
      404:
        description: Department not found
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Check if department exists
        cursor.execute("SELECT id FROM department WHERE id = %s", [department_id])
        if not cursor.fetchone():
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Department not found'
            }), 404
        
        # Delete the department
        cursor.execute("DELETE FROM department WHERE id = %s", [department_id])
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': None,
            'message': 'Department deleted successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/staff/<int:staff_id>', methods=['DELETE'])
@jwt_required
def delete_staff(staff_id):
    """
    Delete staff member
    ---
    tags:
      - Staff
    security:
      - jwtAuth: []
    parameters:
      - name: staff_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Staff member deleted successfully
      404:
        description: Staff member not found
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Check if staff exists
        cursor.execute("SELECT id FROM staff WHERE id = %s", [staff_id])
        if not cursor.fetchone():
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Staff member not found'
            }), 404
        
        cursor.execute("DELETE FROM staff WHERE id = %s", [staff_id])
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': None,
            'message': 'Staff member deleted successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

# ==================== Transactions API Endpoints ====================

@api_bp.route('/transactions', methods=['GET'])
@jwt_required
def get_transactions():
    """
    Get all transactions with pagination
    ---
    tags:
      - Transactions
    security:
      - jwtAuth: []
    parameters:
      - name: page
        in: query
        type: integer
        default: 1
        description: Page number
      - name: per_page
        in: query
        type: integer
        default: 10
        description: Items per page
      - name: sort_by
        in: query
        type: string
        default: date
        enum: [id, type, category, amount, date]
      - name: sort_order
        in: query
        type: string
        default: desc
        enum: [asc, desc]
    responses:
      200:
        description: List of transactions
        schema:
          type: object
          properties:
            success:
              type: boolean
            data:
              type: object
              properties:
                transactions:
                  type: array
                pagination:
                  type: object
            message:
              type: string
    """
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        sort_by = request.args.get('sort_by', 'date')
        sort_order = request.args.get('sort_order', 'desc')
        
        valid_columns = ['id', 'type', 'category', 'amount', 'date']
        if sort_by not in valid_columns:
            sort_by = 'date'
        sort_order = 'asc' if sort_order == 'asc' else 'desc'
        
        offset = (page - 1) * per_page
        
        cursor = mysql.connection.cursor()
        cursor.execute("SELECT COUNT(*) FROM transactions")
        total_entries = cursor.fetchone()[0]
        total_pages = (total_entries + per_page - 1) // per_page
        
        cursor.execute(f"""
            SELECT id, type, category, amount, date, description
            FROM transactions
            ORDER BY {sort_by} {sort_order}
            LIMIT %s OFFSET %s
        """, (per_page, offset))
        transactions = cursor.fetchall()
        cursor.close()
        
        transactions_data = []
        for t in transactions:
            transactions_data.append({
                'id': t[0],
                'type': t[1],
                'category': t[2],
                'amount': float(t[3]),
                'date': t[4].strftime('%Y-%m-%d') if isinstance(t[4], (datetime, date)) else str(t[4]),
                'description': t[5] or ''
            })
        
        return jsonify({
            'success': True,
            'data': {
                'transactions': transactions_data,
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total_entries': total_entries,
                    'total_pages': total_pages
                }
            },
            'message': 'Transactions retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/transactions/<int:transaction_id>', methods=['GET'])
@jwt_required
def get_transaction_by_id(transaction_id):
    """
    Get transaction by ID
    ---
    tags:
      - Transactions
    security:
      - jwtAuth: []
    parameters:
      - name: transaction_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Transaction details
      404:
        description: Transaction not found
    """
    try:
        cursor = mysql.connection.cursor()
        cursor.execute("""
            SELECT id, type, category, amount, date, description
            FROM transactions
            WHERE id = %s
        """, [transaction_id])
        transaction = cursor.fetchone()
        cursor.close()
        
        if not transaction:
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Transaction not found'
            }), 404
        
        transaction_data = {
            'id': transaction[0],
            'type': transaction[1],
            'category': transaction[2],
            'amount': float(transaction[3]),
            'date': transaction[4].strftime('%Y-%m-%d') if isinstance(transaction[4], (datetime, date)) else str(transaction[4]),
            'description': transaction[5] or ''
        }
        
        return jsonify({
            'success': True,
            'data': transaction_data,
            'message': 'Transaction retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/transactions', methods=['POST'])
@jwt_required
def create_transaction():
    """
    Create a new transaction
    ---
    tags:
      - Transactions
    security:
      - jwtAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - type
            - category
            - amount
            - date
          properties:
            type:
              type: string
              enum: [Income, Expense]
            category:
              type: string
            amount:
              type: number
            date:
              type: string
              format: date
            description:
              type: string
    responses:
      201:
        description: Transaction created successfully
      400:
        description: Invalid input data
    """
    try:
        data = request.get_json()
        
        if not data or not all(k in data for k in ['type', 'category', 'amount', 'date']):
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Missing required fields: type, category, amount, date'
            }), 400
        
        if data['type'] not in ['Income', 'Expense']:
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Type must be either Income or Expense'
            }), 400
        
        cursor = mysql.connection.cursor()
        cursor.execute("""
            INSERT INTO transactions (type, category, amount, date, description)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            data['type'],
            data['category'],
            float(data['amount']),
            data['date'],
            data.get('description', '')
        ))
        mysql.connection.commit()
        new_id = cursor.lastrowid
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': {'id': new_id},
            'message': 'Transaction created successfully'
        }), 201
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/transactions/<int:transaction_id>', methods=['PUT'])
@jwt_required
def update_transaction(transaction_id):
    """
    Update transaction
    ---
    tags:
      - Transactions
    security:
      - jwtAuth: []
    parameters:
      - name: transaction_id
        in: path
        type: integer
        required: true
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            type:
              type: string
              enum: [Income, Expense]
            category:
              type: string
            amount:
              type: number
            date:
              type: string
              format: date
            description:
              type: string
    responses:
      200:
        description: Transaction updated successfully
      404:
        description: Transaction not found
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'data': None,
                'message': 'No data provided'
            }), 400
        
        cursor = mysql.connection.cursor()
        
        # Check if transaction exists
        cursor.execute("SELECT id FROM transactions WHERE id = %s", [transaction_id])
        if not cursor.fetchone():
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Transaction not found'
            }), 404
        
        # Build update query
        update_fields = []
        values = []
        for field in ['type', 'category', 'amount', 'date', 'description']:
            if field in data:
                if field == 'amount':
                    values.append(float(data[field]))
                else:
                    values.append(data[field])
                update_fields.append(f"{field} = %s")
        
        if not update_fields:
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'No valid fields to update'
            }), 400
        
        values.append(transaction_id)
        query = f"UPDATE transactions SET {', '.join(update_fields)} WHERE id = %s"
        cursor.execute(query, values)
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': {'id': transaction_id},
            'message': 'Transaction updated successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/transactions/<int:transaction_id>', methods=['DELETE'])
@jwt_required
def delete_transaction(transaction_id):
    """
    Delete transaction
    ---
    tags:
      - Transactions
    security:
      - jwtAuth: []
    parameters:
      - name: transaction_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Transaction deleted successfully
      404:
        description: Transaction not found
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Check if transaction exists
        cursor.execute("SELECT id FROM transactions WHERE id = %s", [transaction_id])
        if not cursor.fetchone():
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Transaction not found'
            }), 404
        
        cursor.execute("DELETE FROM transactions WHERE id = %s", [transaction_id])
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': None,
            'message': 'Transaction deleted successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/transactions/summary', methods=['GET'])
@jwt_required
def get_transactions_summary():
    """
    Get financial summary
    ---
    tags:
      - Transactions
    security:
      - jwtAuth: []
    responses:
      200:
        description: Financial summary data
        schema:
          type: object
          properties:
            success:
              type: boolean
            data:
              type: object
              properties:
                total_income:
                  type: number
                total_expense:
                  type: number
                balance:
                  type: number
            message:
              type: string
    """
    try:
        cursor = mysql.connection.cursor()
        
        cursor.execute("SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Income'")
        total_income = float(cursor.fetchone()[0])
        
        cursor.execute("SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Expense'")
        total_expense = float(cursor.fetchone()[0])
        
        balance = total_income - total_expense
        
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': {
                'total_income': total_income,
                'total_expense': total_expense,
                'balance': balance
            },
            'message': 'Summary retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

# ==================== Attendance API Endpoints ====================

@api_bp.route('/attendance', methods=['GET'])
@jwt_required
def get_attendance():
    """
    Get attendance records
    ---
    tags:
      - Attendance
    security:
      - jwtAuth: []
    parameters:
      - name: staff_id
        in: query
        type: integer
        description: Filter by staff ID
      - name: date
        in: query
        type: string
        format: date
        description: Filter by date
    responses:
      200:
        description: List of attendance records
    """
    try:
        staff_id = request.args.get('staff_id', type=int)
        date = request.args.get('date')
        
        cursor = mysql.connection.cursor()
        
        if staff_id and date:
            cursor.execute("""
                SELECT a.id, a.staff_id, s.name, a.checkin_time, a.checkout_time
                FROM attendance a
                JOIN staff s ON a.staff_id = s.id
                WHERE a.staff_id = %s AND DATE(a.checkin_time) = %s
                ORDER BY a.checkin_time DESC
            """, (staff_id, date))
        elif staff_id:
            cursor.execute("""
                SELECT a.id, a.staff_id, s.name, a.checkin_time, a.checkout_time
                FROM attendance a
                JOIN staff s ON a.staff_id = s.id
                WHERE a.staff_id = %s
                ORDER BY a.checkin_time DESC
            """, [staff_id])
        elif date:
            cursor.execute("""
                SELECT a.id, a.staff_id, s.name, a.checkin_time, a.checkout_time
                FROM attendance a
                JOIN staff s ON a.staff_id = s.id
                WHERE DATE(a.checkin_time) = %s
                ORDER BY a.checkin_time DESC
            """, [date])
        else:
            cursor.execute("""
                SELECT a.id, a.staff_id, s.name, a.checkin_time, a.checkout_time
                FROM attendance a
                JOIN staff s ON a.staff_id = s.id
                ORDER BY a.checkin_time DESC
                LIMIT 100
            """)
        
        records = cursor.fetchall()
        cursor.close()
        
        attendance_data = []
        for record in records:
            attendance_data.append({
                'id': record[0],
                'staff_id': record[1],
                'staff_name': record[2],
                'checkin_time': record[3].strftime('%Y-%m-%d %H:%M:%S') if record[3] else None,
                'checkout_time': record[4].strftime('%Y-%m-%d %H:%M:%S') if record[4] else None
            })
        
        return jsonify({
            'success': True,
            'data': attendance_data,
            'message': 'Attendance records retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/attendance/checkin/<int:staff_id>', methods=['POST'])
@jwt_required
def api_checkin(staff_id):
    """
    Check in staff member
    ---
    tags:
      - Attendance
    security:
      - jwtAuth: []
    parameters:
      - name: staff_id
        in: path
        type: integer
        required: true
    responses:
      201:
        description: Staff checked in successfully
      400:
        description: Staff already checked in
      404:
        description: Staff member not found
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Check if staff exists
        cursor.execute("SELECT id FROM staff WHERE id = %s", [staff_id])
        if not cursor.fetchone():
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Staff member not found'
            }), 404
        
        # Check if already checked in
        cursor.execute("""
            SELECT id FROM attendance
            WHERE staff_id = %s AND checkout_time IS NULL
        """, [staff_id])
        if cursor.fetchone():
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Staff member already checked in'
            }), 400
        
        cursor.execute("INSERT INTO attendance (staff_id, checkin_time) VALUES (%s, NOW())", [staff_id])
        mysql.connection.commit()
        new_id = cursor.lastrowid
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': {'id': new_id},
            'message': 'Staff checked in successfully'
        }), 201
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

@api_bp.route('/attendance/checkout/<int:staff_id>', methods=['POST'])
@jwt_required
def api_checkout(staff_id):
    """
    Check out staff member
    ---
    tags:
      - Attendance
    security:
      - jwtAuth: []
    parameters:
      - name: staff_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Staff checked out successfully
      400:
        description: Staff not checked in
      404:
        description: Staff member not found
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Check if staff exists
        cursor.execute("SELECT id FROM staff WHERE id = %s", [staff_id])
        if not cursor.fetchone():
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Staff member not found'
            }), 404
        
        # Check if checked in
        cursor.execute("""
            SELECT id FROM attendance
            WHERE staff_id = %s AND checkout_time IS NULL
            ORDER BY checkin_time DESC LIMIT 1
        """, [staff_id])
        attendance_record = cursor.fetchone()
        
        if not attendance_record:
            cursor.close()
            return jsonify({
                'success': False,
                'data': None,
                'message': 'Staff member is not checked in'
            }), 400
        
        cursor.execute("""
            UPDATE attendance
            SET checkout_time = NOW()
            WHERE id = %s
        """, [attendance_record[0]])
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({
            'success': True,
            'data': None,
            'message': 'Staff checked out successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500

# ==================== Dashboard API Endpoints ====================

@api_bp.route('/dashboard/stats', methods=['GET'])
@jwt_required
def get_dashboard_stats():
    """
    Get dashboard statistics
    ---
    tags:
      - Dashboard
    security:
      - jwtAuth: []
    responses:
      200:
        description: Dashboard statistics
        schema:
          type: object
          properties:
            totalIncome:
              type: number
            totalExpenses:
              type: number
            balance:
              type: number
            totalStaff:
              type: integer
            recentTransactions:
              type: array
              items:
                type: object
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Get current month date range
        today = date.today()
        current_month_start = date(today.year, today.month, 1)
        last_month_start = date(today.year, today.month - 1, 1) if today.month > 1 else date(today.year - 1, 12, 1)
        last_month_end = current_month_start - timedelta(days=1)
        
        # Get financial summary (all time)
        cursor.execute("SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Income'")
        total_income = float(cursor.fetchone()[0])
        
        cursor.execute("SELECT IFNULL(SUM(amount), 0) FROM transactions WHERE type = 'Expense'")
        total_expenses = float(cursor.fetchone()[0])
        
        balance = total_income - total_expenses
        
        # Get current month financial summary
        cursor.execute("""
            SELECT IFNULL(SUM(amount), 0) 
            FROM transactions 
            WHERE type = 'Income' AND date >= %s
        """, (current_month_start,))
        current_month_income = float(cursor.fetchone()[0])
        
        cursor.execute("""
            SELECT IFNULL(SUM(amount), 0) 
            FROM transactions 
            WHERE type = 'Expense' AND date >= %s
        """, (current_month_start,))
        current_month_expenses = float(cursor.fetchone()[0])
        
        current_month_balance = current_month_income - current_month_expenses
        
        # Get last month financial summary
        cursor.execute("""
            SELECT IFNULL(SUM(amount), 0) 
            FROM transactions 
            WHERE type = 'Income' AND date >= %s AND date <= %s
        """, (last_month_start, last_month_end))
        last_month_income = float(cursor.fetchone()[0])
        
        cursor.execute("""
            SELECT IFNULL(SUM(amount), 0) 
            FROM transactions 
            WHERE type = 'Expense' AND date >= %s AND date <= %s
        """, (last_month_start, last_month_end))
        last_month_expenses = float(cursor.fetchone()[0])
        
        last_month_balance = last_month_income - last_month_expenses
        
        # Calculate trends
        def calculate_trend(current, previous):
            if previous == 0:
                return 100.0 if current > 0 else 0.0
            try:
                trend = ((current - previous) / previous) * 100
                # Handle edge cases
                if not isinstance(trend, (int, float)) or trend != trend:  # Check for NaN
                    return 0.0
                if abs(trend) == float('inf'):  # Check for Infinity
                    return 0.0
                return float(trend)
            except (ZeroDivisionError, TypeError, ValueError):
                return 0.0
        
        income_trend = calculate_trend(current_month_income, last_month_income)
        expenses_trend = calculate_trend(current_month_expenses, last_month_expenses)
        balance_trend = calculate_trend(current_month_balance, last_month_balance)
        
        # Ensure all trends are valid numbers
        income_trend = float(income_trend) if isinstance(income_trend, (int, float)) and income_trend == income_trend else 0.0
        expenses_trend = float(expenses_trend) if isinstance(expenses_trend, (int, float)) and expenses_trend == expenses_trend else 0.0
        balance_trend = float(balance_trend) if isinstance(balance_trend, (int, float)) and balance_trend == balance_trend else 0.0
        
        # Get staff count
        cursor.execute("SELECT COUNT(*) FROM staff")
        total_staff = cursor.fetchone()[0]
        
        # Get previous month staff count
        # Try to use created_at if it exists, otherwise default to 0
        try:
            cursor.execute("""
                SELECT COUNT(*) 
                FROM staff 
                WHERE DATE(created_at) < %s OR created_at IS NULL
            """, (current_month_start,))
            last_month_staff = cursor.fetchone()[0]
            staff_trend_value = total_staff - last_month_staff
        except:
            # If created_at column doesn't exist, set trend to 0
            staff_trend_value = 0
        
        # Get recent transactions (last 5)
        cursor.execute("""
            SELECT id, type, category, amount, date, description
            FROM transactions
            ORDER BY date DESC, id DESC
            LIMIT 5
        """)
        recent_transactions = cursor.fetchall()
        cursor.close()
        
        transactions_data = []
        for t in recent_transactions:
            transactions_data.append({
                'id': t[0],
                'type': t[1],
                'category': t[2],
                'amount': float(t[3]),
                'date': t[4].strftime('%Y-%m-%d') if isinstance(t[4], (datetime, date)) else str(t[4]),
                'description': t[5] or ''
            })
        
        return jsonify({
            'success': True,
            'data': {
                'totalIncome': total_income,
                'totalExpenses': total_expenses,
                'balance': balance,
                'totalStaff': total_staff,
                'recentTransactions': transactions_data,
                'trends': {
                    'income': {
                        'value': income_trend,
                        'up': income_trend >= 0
                    },
                    'expenses': {
                        'value': expenses_trend,
                        'up': expenses_trend >= 0
                    },
                    'balance': {
                        'value': balance_trend,
                        'up': balance_trend >= 0
                    },
                    'staff': {
                        'value': staff_trend_value,
                        'up': staff_trend_value >= 0
                    }
                }
            },
            'message': 'Dashboard statistics retrieved successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'data': None,
            'message': str(e)
        }), 500
