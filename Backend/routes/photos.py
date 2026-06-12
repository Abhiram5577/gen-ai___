from flask import Blueprint, request, current_app
from extensions import db
from sqlalchemy import or_
from models import Photo
from utils.helpers import success_response, error_response
from utils.decorators import token_required, get_current_user_id
from services.storage_service import StorageService

photos_bp = Blueprint('photos', __name__, url_prefix='/api/photos')


def get_storage_service():
    """Get storage service instance"""
    return StorageService(
        current_app.config['UPLOAD_FOLDER'],
        current_app.config['ALLOWED_EXTENSIONS']
    )


@photos_bp.route('', methods=['GET'])
@token_required
def get_photos():
    """Get all photos for authenticated user, with optional search."""
    try:
        user_id = get_current_user_id()
        
        # Get query parameters for pagination and search
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search_term = request.args.get('q', None, type=str)
        
        # Base query
        photos_query = Photo.query.filter_by(user_id=user_id)

        # Add search filter if a search term is provided
        if search_term:
            search_ilike = f"%{search_term}%"
            
            # Search across title, filename, AI description, and both tag types.
            # For JSON tag fields, we cast to string and use a LIKE query.
            # This is a portable way to search within a JSON array.
            search_filter = or_(
                Photo.title.ilike(search_ilike),
                Photo.original_filename.ilike(search_ilike),
                Photo.ai_description.ilike(search_ilike),
                db.cast(Photo.user_tags, db.String).ilike(f'%"{search_term}"%'),
                db.cast(Photo.ai_tags, db.String).ilike(f'%"{search_term}"%')
            )
            photos_query = photos_query.filter(search_filter)
        
        # Order and paginate
        photos_query = photos_query.order_by(Photo.upload_date.desc())
        photos_paginated = photos_query.paginate(page=page, per_page=per_page, error_out=False)
        
        return success_response({
            'photos': [photo.to_dict() for photo in photos_paginated.items],
            'total': photos_paginated.total,
            'page': page,
            'per_page': per_page,
            'pages': photos_paginated.pages
        })
        
    except Exception as e:
        current_app.logger.error(f"Failed to get photos: {e}")
        return error_response(f'Failed to get photos: {str(e)}', 500)


@photos_bp.route('/recent', methods=['GET'])
@token_required
def get_recent_photos():
    """Get recently uploaded photos"""
    try:
        user_id = get_current_user_id()
        limit = request.args.get('limit', 8, type=int)
        
        photos = Photo.query.filter_by(user_id=user_id)\
            .order_by(Photo.upload_date.desc())\
            .limit(limit)\
            .all()
        
        return success_response({
            'photos': [photo.to_dict() for photo in photos]
        })
        
    except Exception as e:
        return error_response(f'Failed to get recent photos: {str(e)}', 500)


@photos_bp.route('/<int:photo_id>', methods=['GET'])
@token_required
def get_photo(photo_id):
    """Get specific photo details"""
    try:
        user_id = get_current_user_id()
        photo = Photo.query.filter_by(id=photo_id, user_id=user_id).first()
        
        if not photo:
            return error_response('Photo not found', 404)
        
        return success_response(photo.to_dict(include_faces=True))
        
    except Exception as e:
        return error_response(f'Failed to get photo: {str(e)}', 500)


@photos_bp.route('/upload', methods=['POST'])
@token_required
def upload_photo():
    """Upload new photo(s)"""
    try:
        user_id = get_current_user_id()
        
        # Check if files are present
        if 'photos' not in request.files:
            return error_response('No photos provided', 400)
        
        files = request.files.getlist('photos')
        if not files or files[0].filename == '':
            return error_response('No photos selected', 400)
        
        storage_service = get_storage_service()
        uploaded_photos = []
        
        for file in files:
            try:
                # Save file
                original_filename, unique_filename, file_size, width, height = \
                    storage_service.save_photo(file)
                
                # Create photo record
                photo = Photo(
                    filename=unique_filename,
                    original_filename=original_filename,
                    url=storage_service.get_photo_url(unique_filename, request.host_url),
                    user_id=user_id,
                    file_size=file_size,
                    width=width,
                    height=height
                )
                
                db.session.add(photo)
                uploaded_photos.append(photo)
                
            except ValueError as e:
                continue  # Skip invalid files
        
        if not uploaded_photos:
            return error_response('No valid photos uploaded', 400)
        
        db.session.commit()
        
        return success_response({
            'photos': [photo.to_dict() for photo in uploaded_photos],
            'count': len(uploaded_photos)
        }, 'Photos uploaded successfully', 201)
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Upload failed: {str(e)}', 500)


@photos_bp.route('/<int:photo_id>', methods=['PUT'])
@token_required
def update_photo(photo_id):
    """Update photo metadata"""
    try:
        user_id = get_current_user_id()
        photo = Photo.query.filter_by(id=photo_id, user_id=user_id).first()
        
        if not photo:
            return error_response('Photo not found', 404)
        
        data = request.get_json()
        
        # Update allowed fields
        if 'title' in data:
            photo.title = data['title']
        if 'location' in data:
            photo.location = data['location']
        
        db.session.commit()
        
        return success_response(photo.to_dict(), 'Photo updated successfully')
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Update failed: {str(e)}', 500)


@photos_bp.route('/stats', methods=['GET'])
@token_required
def get_photo_stats():
    """Get photo statistics and storage usage"""
    try:
        user_id = get_current_user_id()
        
        # Get count and storage usage
        photo_stats = db.session.query(
            db.func.count(Photo.id).label('count'),
            db.func.sum(Photo.file_size).label('total_size')
        ).filter_by(user_id=user_id).first()
        
        count = photo_stats.count or 0
        total_size = photo_stats.total_size or 0
        
        # Define storage limit (e.g., 20 GB in bytes)
        storage_limit = 20 * 1024 * 1024 * 1024
        
        return success_response({
            'count': count,
            'total_size': total_size,
            'storage_limit': storage_limit,
            'usage_percentage': round((total_size / storage_limit) * 100, 2) if storage_limit > 0 else 0
        })
        
    except Exception as e:
        return error_response(f'Failed to get stats: {str(e)}', 500)


@photos_bp.route('/<int:photo_id>', methods=['DELETE'])
@token_required
def delete_photo(photo_id):
    """Delete a photo"""
    try:
        user_id = get_current_user_id()
        photo = Photo.query.filter_by(id=photo_id, user_id=user_id).first()
        
        if not photo:
            return error_response('Photo not found', 404)
        
        # Delete file from storage
        storage_service = get_storage_service()
        storage_service.delete_photo(photo.filename)
        
        # Delete from database
        db.session.delete(photo)
        db.session.commit()
        
        return success_response(message='Photo deleted successfully')
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Delete failed: {str(e)}', 500)


@photos_bp.route('/<int:photo_id>/tags', methods=['PUT'])
@token_required
def update_user_tags(photo_id):
    """Update user-defined tags for a specific photo"""
    try:
        user_id = get_current_user_id()
        photo = Photo.query.filter_by(id=photo_id, user_id=user_id).first()

        if not photo:
            return error_response('Photo not found', 404)

        data = request.get_json()

        if not data or 'user_tags' not in data:
            return error_response('User tags are required in the request body', 400)

        user_tags = data['user_tags']

        # Validate that user_tags is a list of strings
        if not isinstance(user_tags, list) or not all(isinstance(tag, str) for tag in user_tags):
            return error_response('User tags must be a list of strings', 400)

        # Update the user_tags column
        photo.user_tags = user_tags
        db.session.commit()

        return success_response(photo.to_dict(), 'User tags updated successfully')

    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error updating user tags for photo {photo_id}: {e}")
        return error_response(f'Failed to update user tags: {str(e)}', 500)
