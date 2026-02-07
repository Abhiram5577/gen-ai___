import random


class FaceService:
    """Service for face detection and recognition"""
    
    def __init__(self):
        # Placeholder for face recognition model initialization
        # In production, initialize face_recognition library or similar
        pass
    
    def detect_faces(self, photo_path):
        """
        Detect faces in a photo
        Returns list of face data with bounding boxes and encodings
        """
        # DETERMINISTIC MOCK IMPLEMENTATION
        # For a given photo_path, always return the same number of faces
        # We use the hash of the filename to decide how many faces to "detect"
        import hashlib
        filename = os.path.basename(photo_path)
        hash_val = int(hashlib.md5(filename.encode()).hexdigest(), 16)
        
        # Consistent number of faces (0-4) based on hash
        num_faces = hash_val % 5
        
        faces = []
        for i in range(num_faces):
            # Seed the random number generator with photo hash and index
            # to get consistent bounding boxes
            random.seed(hash_val + i)
            face_data = {
                'bounding_box': {
                    'x': random.randint(50, 200),
                    'y': random.randint(50, 200),
                    'width': random.randint(80, 150),
                    'height': random.randint(80, 150)
                },
                'confidence': round(random.uniform(0.90, 0.99), 2),
                'encoding': f"encoding_{hash_val}_{i}" 
            }
            faces.append(face_data)
        
        # Reset seed to avoid affecting other random calls
        random.seed(None)
        return faces
    
    def match_face(self, face_encoding, known_faces):
        """
        Match a face encoding against known faces
        Returns the person_name if matched, None otherwise
        
        Args:
            face_encoding: Face encoding to match
            known_faces: List of known face encodings with person names
        
        Returns:
            str or None
        """
        # MOCK IMPLEMENTATION
        # In production, use face comparison algorithms
        
        # Randomly match or not match
        if known_faces and random.random() > 0.5:
            return random.choice(known_faces)['person_name']
        
        return None
    
    def cluster_faces(self, faces):
        """
        Cluster similar faces together
        Returns groups of similar faces
        
        Args:
            faces: List of face objects
        
        Returns:
            dict with clustered faces
        """
        # MOCK IMPLEMENTATION
        # In production, use clustering algorithms on face encodings
        
        clusters = {}
        for face in faces:
            person_name = face.person_name or 'Unknown'
            if person_name not in clusters:
                clusters[person_name] = []
            clusters[person_name].append(face)
        
        return clusters
    
    def get_face_statistics(self, user_id, db):
        """
        Get statistics about faces for a user
        """
        from models import Face, Photo
        
        # Get total faces
        total_faces = Face.query.join(Photo).filter(Photo.user_id == user_id).count()
        
        # Get identified vs unidentified
        identified = Face.query.join(Photo).filter(
            Photo.user_id == user_id,
            Face.person_name.isnot(None)
        ).count()
        
        unidentified = total_faces - identified
        
        # Get unique people
        unique_people = db.session.query(Face.person_name)\
            .join(Photo)\
            .filter(Photo.user_id == user_id, Face.person_name.isnot(None))\
            .distinct()\
            .count()
        
        return {
            'total_faces': total_faces,
            'identified': identified,
            'unidentified': unidentified,
            'unique_people': unique_people
        }
