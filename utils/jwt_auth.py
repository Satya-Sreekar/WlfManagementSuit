import jwt
from datetime import datetime, timedelta
from functools import wraps
from flask import request, jsonify, current_app

def generate_token(user_id, username, role):
    """
    Generate a JWT token for a user.
    
    Args:
        user_id: User ID
        username: Username
        role: User role (admin/staff)
    
    Returns:
        JWT token string
    """
    payload = {
        'user_id': user_id,
        'username': username,
        'role': role,
        'exp': datetime.utcnow() + timedelta(hours=1),
        'iat': datetime.utcnow()
    }
    
    secret_key = current_app.config.get('JWT_SECRET_KEY')
    algorithm = current_app.config.get('JWT_ALGORITHM', 'HS256')
    
    token = jwt.encode(payload, secret_key, algorithm=algorithm)
    # Ensure token is returned as string (PyJWT 2.x returns string, but being explicit)
    return str(token) if not isinstance(token, str) else token

def verify_token(token):
    """
    Verify and decode a JWT token.
    
    Args:
        token: JWT token string
    
    Returns:
        dict: Decoded token payload if valid, None if invalid
    """
    try:
        secret_key = current_app.config.get('JWT_SECRET_KEY')
        algorithm = current_app.config.get('JWT_ALGORITHM', 'HS256')
        
        payload = jwt.decode(token, secret_key, algorithms=[algorithm])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def get_token_from_request():
    """
    Extract JWT token from Authorization header or cookie.
    
    Returns:
        str: Token if found, None otherwise
    """
    # First, try to get token from Authorization header (for API requests)
    auth_header = request.headers.get('Authorization')
    if auth_header:
        try:
            # Expected format: "Bearer <token>"
            parts = auth_header.split()
            if len(parts) == 2 and parts[0].lower() == 'bearer':
                return parts[1]
        except Exception:
            pass
    
    # If not in header, try to get from cookie (for web requests)
    token = request.cookies.get('jwt_token')
    if token:
        return token
    
    return None

def get_current_user():
    """
    Get current user from JWT token in request.
    
    Returns:
        dict: User data (id, username, role) if token is valid, None otherwise
    """
    token = get_token_from_request()
    if not token:
        return None
    
    payload = verify_token(token)
    if not payload:
        return None
    
    return {
        'id': payload.get('user_id'),
        'username': payload.get('username'),
        'role': payload.get('role')
    }

def jwt_required(f):
    """
    Decorator to require JWT authentication for a route.
    Works for both JSON API responses and HTML responses.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = get_token_from_request()
        
        if not token:
            # Check if this is an API request
            if request.path.startswith('/api/') or request.is_json:
                return jsonify({
                    'success': False,
                    'data': None,
                    'message': 'Authentication required. Please provide a valid JWT token.'
                }), 401
            # For web routes, redirect to login
            from flask import redirect, url_for
            return redirect(url_for('auth_bp.login'))
        
        payload = verify_token(token)
        if not payload:
            # Check if this is an API request
            if request.path.startswith('/api/') or request.is_json:
                return jsonify({
                    'success': False,
                    'data': None,
                    'message': 'Invalid or expired token. Please login again.'
                }), 401
            # For web routes, redirect to login
            from flask import redirect, url_for
            return redirect(url_for('auth_bp.login'))
        
        # Store user info in request context for easy access
        request.current_user = {
            'id': payload.get('user_id'),
            'username': payload.get('username'),
            'role': payload.get('role')
        }
        
        return f(*args, **kwargs)
    
    return decorated_function

