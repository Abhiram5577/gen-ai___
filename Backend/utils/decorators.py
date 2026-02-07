from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from models import User


def token_required(f):
    """Decorator to require JWT token for routes (optional in guest mode)"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            verify_jwt_in_request(optional=True)
        except Exception:
            pass
        return f(*args, **kwargs)
    return decorated_function


def get_current_user_id():
    """Get the current user ID from JWT token, or fallback to Guest user"""
    identity = get_jwt_identity()
    if identity:
        return identity
    
    # Fallback to Guest user
    guest = User.query.filter_by(email='guest@example.com').first()
    return guest.id if guest else None
