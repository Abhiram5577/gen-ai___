from flask import Blueprint, request
from extensions import db
from models import Photo
from utils.helpers import success_response, error_response
from utils.decorators import token_required, get_current_user_id
from services.ai_service import AIService

chat_bp = Blueprint('chat', __name__, url_prefix='/api/chat')


@chat_bp.route('/search', methods=['POST'])
@token_required
def ai_search():
    """AI-powered natural language photo search"""
    try:
        user_id = get_current_user_id()
        data = request.get_json()
        
        if not data or not data.get('query'):
            return error_response('Search query is required', 400)
        
        query = data['query']
        
        # Get user's photos
        photos = Photo.query.filter_by(user_id=user_id)\
            .order_by(Photo.upload_date.desc())\
            .all()
        
        if not photos:
            return success_response({
                'query': query,
                'categories': [],
                'ai_insights': ['No photos found in your gallery']
            })
        
        # Use AI service to search
        ai_service = AIService()
        results = ai_service.search_photos(query, photos)
        
        return success_response(results)
        
    except Exception as e:
        return error_response(f'Search failed: {str(e)}', 500)
