from flask import Blueprint, request
from flask_jwt_extended import create_access_token
from extensions import db
from models import User
from utils.helpers import success_response, error_response
from utils.decorators import token_required, get_current_user_id

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or not data.get('email') or not data.get('password') or not data.get('name'):
            return error_response('Email, password, and name are required', 400)
        
        # Check if user already exists
        if User.query.filter_by(email=data['email']).first():
            return error_response('Email already registered', 409)
        
        # Create new user
        user = User(
            email=data['email'],
            name=data['name']
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.commit()
        
        # Generate access token
        access_token = create_access_token(identity=user.id)
        
        return success_response({
            'user': user.to_dict(),
            'access_token': access_token
        }, 'User registered successfully', 201)
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Registration failed: {str(e)}', 500)


@auth_bp.route('/login', methods=['POST'])
def login():
    """Login user and return JWT token"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or not data.get('email') or not data.get('password'):
            return error_response('Email and password are required', 400)
        
        # Find user
        user = User.query.filter_by(email=data['email']).first()
        
        # Verify credentials
        if not user or not user.check_password(data['password']):
            return error_response('Invalid email or password', 401)
        
        # Generate access token
        access_token = create_access_token(identity=user.id)
        
        return success_response({
            'user': user.to_dict(),
            'access_token': access_token
        }, 'Login successful')
        
    except Exception as e:
        return error_response(f'Login failed: {str(e)}', 500)


@auth_bp.route('/me', methods=['GET'])
@token_required
def get_current_user():
    """Get current user information"""
    try:
        user_id = get_current_user_id()
        user = User.query.get(user_id)
        
        if not user:
            return error_response('User not found', 404)
        
        return success_response(user.to_dict())
        
    except Exception as e:
        return error_response(f'Failed to get user info: {str(e)}', 500)


@auth_bp.route('/logout', methods=['POST'])
@token_required
def logout():
    """Logout user (client-side token removal)"""
    # JWT tokens are stateless, so logout is handled client-side
    # This endpoint exists for consistency and future token blacklisting
    return success_response(message='Logout successful')
