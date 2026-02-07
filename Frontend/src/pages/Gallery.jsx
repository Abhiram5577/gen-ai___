import React, { useState, useEffect } from 'react';
import UploadButton from '../components/UploadButton';
import PhotoCard from '../components/PhotoCard';
import { photoService } from '../services/photoService';

const Gallery = () => {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPhotos = async () => {
        try {
            setLoading(true);
            const response = await photoService.getAll();
            setPhotos(response.data.data.photos || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching photos:', err);
            setError('Failed to load gallery. Please make sure you are logged in.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPhotos();
    }, []);

    const handleFilesSelected = async (files) => {
        try {
            const formData = new FormData();
            files.forEach(file => {
                formData.append('photos', file);
            });

            await photoService.upload(formData);
            // Refresh gallery after upload
            fetchPhotos();
        } catch (err) {
            console.error('Upload failed:', err);
            alert('Failed to upload photos. Please try again.');
        }
    };

    if (loading && photos.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <main className="flex-1 p-8 pb-24">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Gallery</h1>
                    <p className="text-gray-500">
                        {photos.length > 0
                            ? `Showing all ${photos.length} photos.`
                            : 'All your memories in one place.'}
                    </p>
                </div>
            </header>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-8">
                    {error}
                </div>
            )}

            {photos.length === 0 && !loading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg mb-4">No photos found in your gallery.</p>
                    <p className="text-sm text-gray-400">Click the upload button to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {photos.map(photo => (
                        <PhotoCard key={photo.id} photo={photo} />
                    ))}
                </div>
            )}

            <UploadButton onFilesSelected={handleFilesSelected} />
        </main>
    );
};

export default Gallery;

