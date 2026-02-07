from datetime import datetime
from extensions import db


class Face(db.Model):
    __tablename__ = 'faces'
    
    id = db.Column(db.Integer, primary_key=True)
    photo_id = db.Column(db.Integer, db.ForeignKey('photos.id'), nullable=False, index=True)
    person_name = db.Column(db.String(100), index=True)  # User-assigned name
    bounding_box = db.Column(db.JSON)  # Store face coordinates {x, y, width, height}
    confidence = db.Column(db.Float)  # Detection confidence score
    face_encoding = db.Column(db.LargeBinary)  # Store face encoding for recognition
    detected_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert face object to dictionary"""
        return {
            'id': self.id,
            'photo_id': self.photo_id,
            'person_name': self.person_name,
            'bounding_box': self.bounding_box,
            'confidence': self.confidence,
            'detected_at': self.detected_at.isoformat() if self.detected_at else None
        }
    
    def __repr__(self):
        return f'<Face {self.person_name or "Unknown"} in Photo {self.photo_id}>'
