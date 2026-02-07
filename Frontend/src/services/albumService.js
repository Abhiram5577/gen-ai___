import api from './api';

export const albumService = {
    getAll: () => api.get('/albums'),
    getById: (id) => api.get(`/albums/${id}`),
    create: (data) => api.post('/albums', data),
    update: (id, data) => api.put(`/albums/${id}`, data),
    delete: (id) => api.delete(`/albums/${id}`),
    addPhotos: (id, photoIds) => api.post(`/albums/${id}/photos`, { photo_ids: photoIds }),
    removePhoto: (id, photoId) => api.delete(`/albums/${id}/photos/${photoId}`),
};
