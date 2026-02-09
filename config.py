import yaml
import os
from datetime import timedelta
import secrets

def load_config(app):
    """
    Loads database configuration from db.yaml and applies it to the Flask `app`.
    You can add or modify any other config settings here.
    """
    with open('db.yaml', 'r') as db_file:
        db_config = yaml.safe_load(db_file)
    
    # Set MySQL config
    app.config['MYSQL_HOST'] = os.environ.get('MYSQL_HOST') or db_config.get('mysql_host')
    app.config['MYSQL_USER'] = os.environ.get('MYSQL_USER') or db_config.get('mysql_user')
    app.config['MYSQL_PASSWORD'] = os.environ.get('MYSQL_PASSWORD') or db_config.get('mysql_password')
    app.config['MYSQL_DB'] = os.environ.get('MYSQL_DB') or db_config.get('mysql_db')

    # Example: if you want to store uploads in 'static/uploads'
    app.config['UPLOAD_FOLDER'] = os.path.join('static', 'uploads')
    
    # JWT Configuration
    # Generate a secure secret key if not set (for production, use environment variable)
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY') or secrets.token_urlsafe(32)
    app.config['JWT_ALGORITHM'] = 'HS256'
    app.config['JWT_EXPIRATION_DELTA'] = timedelta(hours=1)