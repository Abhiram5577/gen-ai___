import api from './api';

export const photoService = {
    getAll: () => api.get('/photos'),
    getRecent: (limit = 8) => api.get(`/photos/recent?limit=${limit}`),
    upload: (formData) => api.post('/photos/upload', formData),
    delete: (id) => api.delete(`/photos/${id}`),
    getStats: () => api.get('/photos/stats'), // Assuming this is for general photo stats
    updatePhotoTags: (photoId, tags) => api.put(`/photos/${photoId}/tags`, { user_tags: tags }),
};
