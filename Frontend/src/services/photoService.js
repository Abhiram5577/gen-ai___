import api from './api';

export const photoService = {
    getAll: () => api.get('/photos'),
    getRecent: (limit = 8) => api.get(`/photos/recent?limit=${limit}`),
    upload: (formData) => api.post('/photos/upload', formData),
    delete: (id) => api.delete(`/photos/${id}`),
    getStats: () => api.get('/photos/stats'),
};
