from datetime import datetime
from extensions import db

# Association table for many-to-many relationship between photos and albums
photo_albums = db.Table('photo_albums',
    db.Column('photo_id', db.Integer, db.ForeignKey('photos.id'), primary_key=True),
    db.Column('album_id', db.Integer, db.ForeignKey('albums.id'), primary_key=True),
    db.Column('added_at', db.DateTime, default=datetime.utcnow)
)


class Photo(db.Model):
    __tablename__ = 'photos'
    
    id = db.Column(db.Integer, primary_key=True)
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    url = db.Column(db.String(500), nullable=False)
    title = db.Column(db.String(200))
    upload_date = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    
    # AI Analysis metadata
    ai_tags = db.Column(db.JSON)  # Store AI-generated tags
    ai_description = db.Column(db.Text)  # AI-generated description
    location = db.Column(db.String(200))  # Detected location
    detected_objects = db.Column(db.JSON)  # Objects detected in the photo
    user_tags = db.Column(db.JSON) # Manually added tags by the user
    
    # Image metadata
    width = db.Column(db.Integer)
    height = db.Column(db.Integer)
    file_size = db.Column(db.Integer)  # in bytes
    
    # Relationships
    faces = db.relationship('Face', backref='photo', lazy='dynamic', cascade='all, delete-orphan')
    albums = db.relationship('Album', secondary=photo_albums, backref=db.backref('photos', lazy='dynamic'))
    
    def to_dict(self, include_faces=False):
        """Convert photo object to dictionary"""
        data = {
            'id': self.id,
            'filename': self.filename,
            'original_filename': self.original_filename,
            'url': self.url,
            'title': self.title or self.original_filename,
            'upload_date': self.upload_date.isoformat() if self.upload_date else None,
            'user_id': self.user_id,
            'ai_tags': self.ai_tags,
            'ai_description': self.ai_description,
            'location': self.location,
            'detected_objects': self.detected_objects,
            'width': self.width,
            'height': self.height,
            'file_size': self.file_size,
            'user_tags': self.user_tags # Include user_tags in the dictionary representation
        }
        
        if include_faces:
            data['faces'] = [face.to_dict() for face in self.faces]
        
        return data
    
    def __repr__(self):
        return f'<Photo {self.filename}>'
