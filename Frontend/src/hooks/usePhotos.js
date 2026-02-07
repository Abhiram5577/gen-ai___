import { useState, useEffect } from 'react';
import { photoService } from '../services/photoService';

export const usePhotos = () => {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // fetch photos logic
    }, []);

    return { photos, loading };
};
