from datetime import datetime
from extensions import db


class Album(db.Model):
    __tablename__ = 'albums'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    cover_photo_id = db.Column(db.Integer, db.ForeignKey('photos.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    is_smart = db.Column(db.Boolean, default=False)  # AI-generated album
    smart_criteria = db.Column(db.JSON)  # Criteria for smart albums
    
    def to_dict(self, include_photos=False):
        """Convert album object to dictionary"""
        data = {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'cover_photo_id': self.cover_photo_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'user_id': self.user_id,
            'is_smart': self.is_smart,
            'smart_criteria': self.smart_criteria,
            'photo_count': self.photos.count() if hasattr(self, 'photos') else 0
        }
        
        if include_photos:
            data['photos'] = [photo.to_dict() for photo in self.photos]
        
        return data
    
    def __repr__(self):
        return f'<Album {self.name}>'
