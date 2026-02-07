import os
from PIL import Image
from werkzeug.utils import secure_filename
from utils.helpers import allowed_file, generate_unique_filename


class StorageService:
    """Service for handling file storage operations"""
    
    def __init__(self, upload_folder, allowed_extensions):
        self.upload_folder = upload_folder
        self.allowed_extensions = allowed_extensions
        
        # Create upload folder if it doesn't exist
        os.makedirs(upload_folder, exist_ok=True)
    
    def save_photo(self, file):
        """
        Save uploaded photo file
        Returns: (filename, file_path, file_size, width, height)
        """
        if not file or not allowed_file(file.filename, self.allowed_extensions):
            raise ValueError('Invalid file type')
        
        # Generate unique filename
        original_filename = secure_filename(file.filename)
        unique_filename = generate_unique_filename(original_filename)
        file_path = os.path.join(self.upload_folder, unique_filename)
        
        # Save file
        file.save(file_path)
        
        # Get file size
        file_size = os.path.getsize(file_path)
        
        # Get image dimensions
        try:
            with Image.open(file_path) as img:
                width, height = img.size
                
                # Optionally create thumbnail
                self._create_thumbnail(img, unique_filename)
        except Exception as e:
            width, height = None, None
        
        return original_filename, unique_filename, file_size, width, height
    
    def _create_thumbnail(self, img, filename):
        """Create thumbnail version of image"""
        thumbnail_folder = os.path.join(self.upload_folder, 'thumbnails')
        os.makedirs(thumbnail_folder, exist_ok=True)
        
        # Create thumbnail (max 300x300)
        img_copy = img.copy()
        img_copy.thumbnail((300, 300), Image.Resampling.LANCZOS)
        
        thumbnail_path = os.path.join(thumbnail_folder, filename)
        img_copy.save(thumbnail_path)
    
    def delete_photo(self, filename):
        """Delete photo file and its thumbnail"""
        try:
            # Delete main file
            file_path = os.path.join(self.upload_folder, filename)
            if os.path.exists(file_path):
                os.remove(file_path)
            
            # Delete thumbnail
            thumbnail_path = os.path.join(self.upload_folder, 'thumbnails', filename)
            if os.path.exists(thumbnail_path):
                os.remove(thumbnail_path)
            
            return True
        except Exception as e:
            print(f"Error deleting file: {e}")
            return False
    
    def get_photo_url(self, filename, base_url):
        """Generate URL for accessing photo"""
        return f"{base_url}/uploads/{filename}"
