import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from config import config
from extensions import db, jwt


def create_app(config_name='development'):
    """Application factory pattern"""
    app = Flask(__name__)
    
    # Load configuration
    app.config.from_object(config.get(config_name, config['default']))
    
    # Security check for production
    if config_name == 'production':
        if app.config.get('SECRET_KEY') == 'dev-secret-key-change-in-production':
            raise ValueError("SECRET_KEY must be set to a unique value in production!")

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    
    # Configure CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": os.getenv('FRONTEND_URL', 'http://localhost:5173'),
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })
    
    # Register blueprints
    from routes.auth import auth_bp
    from routes.photos import photos_bp
    from routes.chat import chat_bp
    from routes.faces import faces_bp
    from routes.albums import albums_bp
    
    app.register_blueprint(auth_bp)
    app.register_blueprint(photos_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(faces_bp)
    app.register_blueprint(albums_bp)
    
    # Serve uploaded files
    @app.route('/uploads/<path:filename>')
    def uploaded_file(filename):
        """Serve uploaded photos"""
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
    
    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        """API health check"""
        return {'status': 'healthy', 'message': 'Gen AI Photo API is running'}
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return {'success': False, 'message': 'Resource not found'}, 404
    
    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return {'success': False, 'message': 'Internal server error'}, 500
    
    # Create database tables
    with app.app_context():
        db.create_all()
        
        # Create Guest user if it doesn't exist
        from models import User
        guest_user = User.query.filter_by(email='guest@example.com').first()
        if not guest_user:
            guest_user = User(
                email='guest@example.com',
                name='Guest User'
            )
            guest_user.set_password('guest123')
            db.session.add(guest_user)
            db.session.commit()
            print("Created default Guest user.")
            
        # Create upload folder if it doesn't exist
        os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    return app


if __name__ == '__main__':
    app = create_app(os.getenv('FLASK_ENV', 'development'))
    app.run(host='0.0.0.0', port=5000, debug=True)
