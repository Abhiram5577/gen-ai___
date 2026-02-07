import api from './api';

export const faceService = {
    getAll: () => api.get('/faces'),
    updateLabel: (id, name) => api.put(`/faces/${id}`, { name }),
    getPhotosByPerson: (personName) => api.get(`/faces/person/${personName}/photos`),
    detectFaces: (photoIds = []) => api.post('/faces/detect', { photo_ids: photoIds }),
};
