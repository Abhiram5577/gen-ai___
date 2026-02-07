import { useState } from 'react';
import { photoService } from '../services/photoService';

export const useUpload = () => {
    const [uploading, setUploading] = useState(false);

    const uploadPhoto = async (file) => {
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            await photoService.upload(formData);
        } finally {
            setUploading(false);
        }
    };

    return { uploadPhoto, uploading };
};
