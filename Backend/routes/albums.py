from flask import Blueprint, request
from extensions import db
from models import Album, Photo
from models.photo import photo_albums
from utils.helpers import success_response, error_response
from utils.decorators import token_required, get_current_user_id

albums_bp = Blueprint('albums', __name__, url_prefix='/api/albums')


@albums_bp.route('', methods=['GET'])
@token_required
def get_albums():
    """Get all albums for user"""
    try:
        user_id = get_current_user_id()
        
        albums = Album.query.filter_by(user_id=user_id)\
            .order_by(Album.created_at.desc())\
            .all()
        
        return success_response({
            'albums': [album.to_dict() for album in albums],
            'count': len(albums)
        })
        
    except Exception as e:
        return error_response(f'Failed to get albums: {str(e)}', 500)


@albums_bp.route('', methods=['POST'])
@token_required
def create_album():
    """Create new album"""
    try:
        user_id = get_current_user_id()
        data = request.get_json()
        
        if not data or not data.get('name'):
            return error_response('Album name is required', 400)
        
        album = Album(
            name=data['name'],
            description=data.get('description'),
            user_id=user_id,
            is_smart=data.get('is_smart', False),
            smart_criteria=data.get('smart_criteria')
        )
        
        db.session.add(album)
        db.session.commit()
        
        # Add photos if provided
        photo_ids = data.get('photo_ids', [])
        if photo_ids:
            photos = Photo.query.filter(
                Photo.id.in_(photo_ids),
                Photo.user_id == user_id
            ).all()
            
            for photo in photos:
                album.photos.append(photo)
            
            db.session.commit()
        
        return success_response(album.to_dict(), 'Album created successfully', 201)
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Failed to create album: {str(e)}', 500)


@albums_bp.route('/<int:album_id>', methods=['GET'])
@token_required
def get_album(album_id):
    """Get album with photos"""
    try:
        user_id = get_current_user_id()
        album = Album.query.filter_by(id=album_id, user_id=user_id).first()
        
        if not album:
            return error_response('Album not found', 404)
        
        return success_response(album.to_dict(include_photos=True))
        
    except Exception as e:
        return error_response(f'Failed to get album: {str(e)}', 500)


@albums_bp.route('/<int:album_id>', methods=['PUT'])
@token_required
def update_album(album_id):
    """Update album details"""
    try:
        user_id = get_current_user_id()
        album = Album.query.filter_by(id=album_id, user_id=user_id).first()
        
        if not album:
            return error_response('Album not found', 404)
        
        data = request.get_json()
        
        if 'name' in data:
            album.name = data['name']
        if 'description' in data:
            album.description = data['description']
        if 'cover_photo_id' in data:
            album.cover_photo_id = data['cover_photo_id']
        
        db.session.commit()
        
        return success_response(album.to_dict(), 'Album updated successfully')
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Failed to update album: {str(e)}', 500)


@albums_bp.route('/<int:album_id>', methods=['DELETE'])
@token_required
def delete_album(album_id):
    """Delete album"""
    try:
        user_id = get_current_user_id()
        album = Album.query.filter_by(id=album_id, user_id=user_id).first()
        
        if not album:
            return error_response('Album not found', 404)
        
        db.session.delete(album)
        db.session.commit()
        
        return success_response(message='Album deleted successfully')
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Failed to delete album: {str(e)}', 500)


@albums_bp.route('/<int:album_id>/photos', methods=['POST'])
@token_required
def add_photos_to_album(album_id):
    """Add photos to album"""
    try:
        user_id = get_current_user_id()
        album = Album.query.filter_by(id=album_id, user_id=user_id).first()
        
        if not album:
            return error_response('Album not found', 404)
        
        data = request.get_json()
        photo_ids = data.get('photo_ids', [])
        
        if not photo_ids:
            return error_response('Photo IDs are required', 400)
        
        # Get photos and verify ownership
        photos = Photo.query.filter(
            Photo.id.in_(photo_ids),
            Photo.user_id == user_id
        ).all()
        
        # Add photos to album
        for photo in photos:
            if photo not in album.photos:
                album.photos.append(photo)
        
        db.session.commit()
        
        return success_response({
            'album': album.to_dict(),
            'added_count': len(photos)
        }, 'Photos added to album')
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Failed to add photos: {str(e)}', 500)


@albums_bp.route('/<int:album_id>/photos/<int:photo_id>', methods=['DELETE'])
@token_required
def remove_photo_from_album(album_id, photo_id):
    """Remove photo from album"""
    try:
        user_id = get_current_user_id()
        album = Album.query.filter_by(id=album_id, user_id=user_id).first()
        
        if not album:
            return error_response('Album not found', 404)
        
        photo = Photo.query.filter_by(id=photo_id, user_id=user_id).first()
        
        if not photo:
            return error_response('Photo not found', 404)
        
        if photo in album.photos:
            album.photos.remove(photo)
            db.session.commit()
        
        return success_response(message='Photo removed from album')
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Failed to remove photo: {str(e)}', 500)
