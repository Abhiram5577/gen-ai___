import React, { createContext, useContext, useState, useEffect } from 'react';

const PhotoContext = createContext();

export const usePhotoContext = () => useContext(PhotoContext);

export const PhotoProvider = ({ children }) => {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Placeholder for fetching photos
    const fetchPhotos = async () => {
        setLoading(true);
        try {
            // API call would go here
            console.log("Fetching photos...");
            setPhotos([]); // Mock empty list
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPhotos();
    }, []);

    const value = {
        photos,
        loading,
        error,
        fetchPhotos
    };

    return (
        <PhotoContext.Provider value={value}>
            {children}
        </PhotoContext.Provider>
    );
};
