from flask import Blueprint, request
from extensions import db
from models import Face, Photo
from utils.helpers import success_response, error_response
from utils.decorators import token_required, get_current_user_id
from services.face_service import FaceService
import os

faces_bp = Blueprint('faces', __name__, url_prefix='/api/faces')


@faces_bp.route('', methods=['GET'])
@token_required
def get_faces():
    """Get all identified faces/people for user"""
    try:
        user_id = get_current_user_id()
        
        # Get unique people with their face counts
        people_query = db.session.query(
            Face.person_name,
            db.func.count(Face.id).label('photo_count')
        ).join(Photo).filter(
            Photo.user_id == user_id,
            Face.person_name.isnot(None)
        ).group_by(Face.person_name).all()
        
        people = [
            {
                'name': person_name,
                'photo_count': count
            }
            for person_name, count in people_query
        ]
        
        # Get statistics
        face_service = FaceService()
        stats = face_service.get_face_statistics(user_id, db)
        
        return success_response({
            'people': people,
            'statistics': stats
        })
        
    except Exception as e:
        return error_response(f'Failed to get faces: {str(e)}', 500)


@faces_bp.route('/<int:face_id>', methods=['PUT'])
@token_required
def update_face_label(face_id):
    """Update person name/label for a face"""
    try:
        user_id = get_current_user_id()
        data = request.get_json()
        
        if not data or 'name' not in data:
            return error_response('Person name is required', 400)
        
        # Get face and verify ownership
        face = Face.query.join(Photo).filter(
            Face.id == face_id,
            Photo.user_id == user_id
        ).first()
        
        if not face:
            return error_response('Face not found', 404)
        
        # Update name
        face.person_name = data['name']
        db.session.commit()
        
        return success_response(face.to_dict(), 'Face label updated successfully')
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Update failed: {str(e)}', 500)


@faces_bp.route('/person/<person_name>/photos', methods=['GET'])
@token_required
def get_photos_by_person(person_name):
    """Get all photos containing a specific person"""
    try:
        from urllib.parse import unquote
        user_id = get_current_user_id()
        # Decode the person_name in case it's URL encoded
        person_name = unquote(person_name)
        
        # Get photos with this person
        photos = db.session.query(Photo).join(Face).filter(
            Photo.user_id == user_id,
            Face.person_name == person_name
        ).distinct().all()
        
        return success_response({
            'person_name': person_name,
            'photos': [photo.to_dict() for photo in photos],
            'count': len(photos)
        })
        
    except Exception as e:
        return error_response(f'Failed to get photos: {str(e)}', 500)


@faces_bp.route('/detect', methods=['POST'])
@token_required
def detect_faces():
    """Trigger face detection on photos"""
    try:
        user_id = get_current_user_id()
        data = request.get_json()
        
        # Get photo IDs to process (or all if not specified)
        photo_ids = data.get('photo_ids', []) if data else []
        
        if photo_ids:
            photos = Photo.query.filter(
                Photo.id.in_(photo_ids),
                Photo.user_id == user_id
            ).all()
        else:
            # Process all photos without faces
            photos = Photo.query.filter_by(user_id=user_id)\
                .outerjoin(Face)\
                .filter(Face.id.is_(None))\
                .limit(50)\
                .all()
        
        if not photos:
            return success_response({
                'processed': 0,
                'faces_detected': 0
            }, 'No photos to process')
        
        face_service = FaceService()
        total_faces = 0
        
        for photo in photos:
            # Detect faces in photo
            photo_path = os.path.join('uploads', photo.filename)
            faces_data = face_service.detect_faces(photo_path)
            
            # Save detected faces
            for face_data in faces_data:
                face = Face(
                    photo_id=photo.id,
                    bounding_box=face_data['bounding_box'],
                    confidence=face_data['confidence']
                )
                db.session.add(face)
                total_faces += 1
        
        db.session.commit()
        
        return success_response({
            'processed': len(photos),
            'faces_detected': total_faces
        }, 'Face detection completed')
        
    except Exception as e:
        db.session.rollback()
        return error_response(f'Face detection failed: {str(e)}', 500)
