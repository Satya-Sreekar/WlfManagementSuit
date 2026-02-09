import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from flasgger import Swagger
from config import load_config
from extensions import mysql
from routes.main import main_bp
from routes.auth import auth_bp
from routes.staff import staff_bp
from routes.attendance import attendance_bp
from routes.invoice import invoice_bp
from routes.transactions import transactions_bp
from routes.api import api_bp

def create_app():
    app = Flask(__name__)
    app.secret_key = 'your_secret_key'  # Needed for sessions, flash messages, etc.

    # Configure CORS to allow requests from frontend
    # Allow all origins for development (you can restrict this in production)
    # This allows access from other devices on the network
    import os
    if os.environ.get('FLASK_ENV') == 'production':
        # In production, restrict to specific origins
        allowed_origins = os.environ.get('ALLOWED_ORIGINS', '').split(',') if os.environ.get('ALLOWED_ORIGINS') else ["https://erp.1wlf.com"]
        CORS(app, 
             origins=allowed_origins,
             methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
             allow_headers=["Content-Type", "Authorization"],
             supports_credentials=True)
    else:
        # In development, allow all origins for all routes to support access from other devices
        # Since we use JWT tokens in Authorization headers (not cookies), 
        # we don't need supports_credentials
        CORS(app, 
             resources={r"/*": {
                 "origins": "*",  # Allow all origins (enables cross-device access)
                 "methods": ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
                 "allow_headers": ["Content-Type", "Authorization"],
                 "supports_credentials": False  # Not needed for JWT token auth
             }})

    # Load database and other configs from YAML
    load_config(app)

    # Initialize extensions
    mysql.init_app(app)

    # Register Blueprints (register before Swagger so it can discover all routes)
    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(staff_bp)
    app.register_blueprint(attendance_bp)
    app.register_blueprint(invoice_bp)
    app.register_blueprint(transactions_bp)
    app.register_blueprint(api_bp)
    
    # Configure Swagger/OpenAPI (after blueprints are registered)
    swagger_config = {
        "headers": [],
        "specs": [
            {
                "endpoint": "apispec",
                "route": "/api/apispec.json",
                "rule_filter": lambda rule: True,
                "model_filter": lambda tag: True,
            }
        ],
        "static_url_path": "/flasgger_static",
        "swagger_ui": True,
        "specs_route": "/api/docs",
        "ui_params": {
            "supportedSubmitMethods": ["get", "post", "put", "delete", "patch"],
            "validatorUrl": None
        }
    }
    
    swagger_template = {
        "swagger": "2.0",
        "info": {
            "title": "WLF ERP API",
            "description": "API documentation for WLF ERP application",
            "version": "1.0.0"
        },
        "host": "localhost:5000",
        "basePath": "/",
        "schemes": ["http", "https"],
        "securityDefinitions": {
            "jwtAuth": {
                "type": "apiKey",
                "name": "Authorization",
                "in": "header",
                "description": "JWT Bearer token authentication. Use the format: Bearer <token>. Click the 'Authorize' button and use the login form, or manually enter 'Bearer <your-token>' after logging in via /api/login endpoint."
            }
        },
        "tags": [
            {
                "name": "Authentication",
                "description": "Authentication endpoints"
            },
            {
                "name": "Staff",
                "description": "Staff management endpoints"
            },
            {
                "name": "Transactions",
                "description": "Financial transaction endpoints"
            },
            {
                "name": "Attendance",
                "description": "Attendance tracking endpoints"
            }
        ]
    }
    
    # Initialize Swagger (Flasgger doesn't use init_app pattern)
    Swagger(app, config=swagger_config, template=swagger_template)

    # Add custom JavaScript for Swagger UI login functionality
    @app.route('/flasgger_static/swagger-ui-login-helper.js')
    def swagger_login_helper():
        """Custom JavaScript to add login functionality to Swagger UI authorization dialog"""
        js_code = """
(function() {
    // Wait for Swagger UI to be ready
    function initSwaggerLogin() {
        // Use MutationObserver to watch for modal appearance
        const observer = new MutationObserver(function(mutations) {
            const modal = document.querySelector('.modal-ux-content');
            if (modal && modal.querySelector('.auth-wrapper')) {
                setTimeout(() => addLoginButton(modal), 100);
            }
        });

        // Observe the document body for changes
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Also listen for clicks on Authorize button
        document.addEventListener('click', function(e) {
            if (e.target && (e.target.textContent === 'Authorize' || 
                e.target.closest('.authorize') || 
                e.target.closest('[class*="authorize"]'))) {
                setTimeout(function() {
                    const modal = document.querySelector('.modal-ux-content');
                    if (modal && modal.querySelector('.auth-wrapper')) {
                        addLoginButton(modal);
                    }
                }, 300);
            }
        });

        // Try immediately in case modal is already open
        setTimeout(function() {
            const modal = document.querySelector('.modal-ux-content');
            if (modal && modal.querySelector('.auth-wrapper')) {
                addLoginButton(modal);
            }
        }, 500);
    }

    function addLoginButton(modal) {
        // Check if button already exists
        if (modal.querySelector('#swagger-login-btn')) {
            return;
        }

        const authWrapper = modal.querySelector('.auth-wrapper');
        if (!authWrapper) return;

        // Hide ALL default Swagger UI auth elements related to jwtAuth
        // This includes inputs, labels, descriptions, and containers
        const allElements = authWrapper.querySelectorAll('*');
        allElements.forEach(el => {
            // Skip our custom login container
            if (el.id === 'swagger-login-container' || el.closest('#swagger-login-container')) {
                return;
            }
            
            const text = el.textContent || '';
            const hasJwtAuth = text.includes('jwtAuth') || 
                              text.includes('JWT Bearer token') ||
                              text.includes('Authorization') ||
                              text.includes('Bearer') ||
                              text.includes('Name: Authorization') ||
                              text.includes('In: header') ||
                              text.includes('Value:');
            
            // Hide inputs, labels, descriptions, and their parent containers
            if (hasJwtAuth || 
                (el.tagName === 'INPUT' && (el.name === 'Authorization' || el.placeholder === 'Authorization')) ||
                (el.tagName === 'LABEL' && text.toLowerCase().includes('authorization'))) {
                el.style.display = 'none';
                // Also hide parent containers if they only contain jwtAuth content
                let parent = el.parentElement;
                while (parent && parent !== authWrapper) {
                    const parentText = parent.textContent || '';
                    if (parentText.includes('jwtAuth') && !parent.querySelector('#swagger-login-container')) {
                        parent.style.display = 'none';
                        break;
                    }
                    parent = parent.parentElement;
                }
            }
        });

        // Find the best container to place our form - look for scheme-container or dialog-ux
        let targetContainer = authWrapper.querySelector('.scheme-container') || 
                            authWrapper.querySelector('.dialog-ux') ||
                            authWrapper.querySelector('[class*="scheme"]') ||
                            authWrapper;

        // Create clean login form - ONLY username, password, role dropdown
        const loginContainer = document.createElement('div');
        loginContainer.id = 'swagger-login-container';
        loginContainer.style.cssText = 'padding: 15px 0;';
        loginContainer.innerHTML = `
            <div style="margin-bottom: 12px;">
                <input type="text" id="swagger-username" placeholder="Username" 
                       style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; font-size: 14px;">
            </div>
            <div style="margin-bottom: 12px;">
                <input type="password" id="swagger-password" placeholder="Password" 
                       style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; font-size: 14px;">
            </div>
            <div style="margin-bottom: 12px;">
                <select id="swagger-role" 
                        style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; font-size: 14px;">
                    <option value="admin">Admin</option>
                    <option value="staff">Staff</option>
                </select>
            </div>
            <button id="swagger-login-btn" 
                    style="width: 100%; padding: 10px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 14px;">
                Login
            </button>
            <div id="swagger-login-message" style="margin-top: 10px; font-size: 12px; display: none;"></div>
        `;

        // Clear any existing jwtAuth content and add our form
        // Find and hide the entire jwtAuth section
        const jwtAuthSections = Array.from(targetContainer.querySelectorAll('div')).filter(div => {
            const text = div.textContent || '';
            return text.includes('jwtAuth') && !div.querySelector('#swagger-login-container');
        });
        
        jwtAuthSections.forEach(section => {
            section.style.display = 'none';
        });
        
        // Append our clean login form
        targetContainer.appendChild(loginContainer);

        // Add login functionality
        const loginBtn = document.getElementById('swagger-login-btn');
        const usernameInput = document.getElementById('swagger-username');
        const passwordInput = document.getElementById('swagger-password');
        const roleSelect = document.getElementById('swagger-role');
        const messageDiv = document.getElementById('swagger-login-message');

        if (loginBtn) {
            loginBtn.addEventListener('click', function() {
                const username = usernameInput.value.trim();
                const password = passwordInput.value.trim();
                const role = roleSelect.value;

                if (!username || !password) {
                    showMessage('Please enter username and password', 'error');
                    return;
                }

                loginBtn.disabled = true;
                loginBtn.textContent = 'Logging in...';
                messageDiv.style.display = 'none';

                // Call login API
                fetch('/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        username: username,
                        password: password,
                        role: role
                    })
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success && data.data && data.data.token) {
                        const token = data.data.token;
                        
                        // Set the token in Swagger UI's authorization
                        // Try multiple methods to ensure compatibility with different Swagger UI versions
                        let tokenSet = false;
                        
                        // Method 1: Swagger UI 3.x/4.x with getSystem
                        if (window.ui && typeof window.ui.getSystem === 'function') {
                            try {
                                const system = window.ui.getSystem();
                                if (system && system.authActions && system.authActions.authorize) {
                                    system.authActions.authorize({
                                        jwtAuth: {
                                            value: 'Bearer ' + token
                                        }
                                    });
                                    tokenSet = true;
                                }
                            } catch(e) {
                                console.log('Method 1 failed:', e);
                            }
                        }
                        
                        // Method 2: Direct authActions (older Swagger UI)
                        if (!tokenSet && window.ui && window.ui.authActions) {
                            try {
                                window.ui.authActions.authorize({
                                    jwtAuth: {
                                        value: 'Bearer ' + token
                                    }
                                });
                                tokenSet = true;
                            } catch(e) {
                                console.log('Method 2 failed:', e);
                            }
                        }
                        
                        // Method 3: Direct DOM manipulation - find the Authorization input and set it
                        if (!tokenSet) {
                            try {
                                // Wait a bit for Swagger UI to render
                                setTimeout(function() {
                                    const authInputs = document.querySelectorAll('input[placeholder*="Authorization"], input[name*="Authorization"], input[data-name*="Authorization"]');
                                    authInputs.forEach(input => {
                                        if (input.type === 'text' || input.type === 'password') {
                                            input.value = 'Bearer ' + token;
                                            // Trigger input event to notify Swagger UI
                                            const event = new Event('input', { bubbles: true });
                                            input.dispatchEvent(event);
                                            const changeEvent = new Event('change', { bubbles: true });
                                            input.dispatchEvent(changeEvent);
                                        }
                                    });
                                    
                                    // Also try to find and click authorize button if available
                                    const authorizeBtn = document.querySelector('button.authorize, .authorize-btn, [class*="authorize"]');
                                    if (authorizeBtn && authorizeBtn.textContent.toLowerCase().includes('authorize')) {
                                        authorizeBtn.click();
                                    }
                                }, 500);
                            } catch(e) {
                                console.log('Method 3 failed:', e);
                            }
                        }
                        
                        // Method 4: Store in localStorage as fallback
                        try {
                            const authData = JSON.parse(localStorage.getItem('swagger-ui-auth') || '{}');
                            authData.jwtAuth = { value: 'Bearer ' + token };
                            localStorage.setItem('swagger-ui-auth', JSON.stringify(authData));
                        } catch(e) {
                            console.log('Could not save to localStorage:', e);
                        }
                        
                        showMessage('Login successful! JWT token set. You can now close this dialog and use protected endpoints.', 'success');
                        loginBtn.textContent = 'Login Successful';
                        loginBtn.style.background = '#4CAF50';
                        
                        // Auto-close after 2 seconds
                        setTimeout(function() {
                            const closeBtn = modal.closest('.modal-ux')?.querySelector('.modal-ux-close');
                            if (closeBtn) closeBtn.click();
                        }, 2000);
                    } else {
                        showMessage('Login failed: ' + (data.message || 'Invalid credentials'), 'error');
                        loginBtn.disabled = false;
                        loginBtn.textContent = 'Login';
                    }
                })
                .catch(error => {
                    showMessage('Error: ' + error.message, 'error');
                    loginBtn.disabled = false;
                    loginBtn.textContent = 'Login';
                });
            });
        }

        function showMessage(message, type) {
            messageDiv.textContent = message;
            messageDiv.style.display = 'block';
            messageDiv.style.color = type === 'success' ? '#4CAF50' : '#f44336';
            messageDiv.style.padding = '8px';
            messageDiv.style.borderRadius = '4px';
            messageDiv.style.background = type === 'success' ? '#e8f5e9' : '#ffebee';
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSwaggerLogin);
    } else {
        initSwaggerLogin();
    }

    // Also try after delays to catch Swagger UI initialization
    setTimeout(initSwaggerLogin, 1000);
    setTimeout(initSwaggerLogin, 2000);
})();
"""
        from flask import Response
        return Response(js_code, mimetype='application/javascript')

    # Inject the login helper script into Swagger UI page
    @app.after_request
    def inject_swagger_login_script(response):
        """Inject custom JavaScript into Swagger UI page"""
        if response.content_type and 'text/html' in response.content_type:
            try:
                content = response.get_data(as_text=True)
                # Check if this is the Swagger UI page
                if '/api/docs' in request.path or 'swagger' in content.lower():
                    # Inject script tag before closing body tag
                    script_tag = '<script src="/flasgger_static/swagger-ui-login-helper.js"></script>'
                    if '</body>' in content and script_tag not in content:
                        content = content.replace('</body>', script_tag + '</body>')
                        response.set_data(content)
            except Exception:
                pass  # Ignore errors during injection
        return response

    # Make sure UPLOAD_FOLDER is set (for profile pictures, etc.)
    if not app.config.get('UPLOAD_FOLDER'):
        app.config['UPLOAD_FOLDER'] = os.path.join('static', 'uploads')

    return app

if __name__ == '__main__':
    # Create and run the Flask app
    application = create_app()
    # Run with debug disabled in production
    is_production = os.environ.get('FLASK_ENV') == 'production'
    application.run(debug=not is_production, host='0.0.0.0')
