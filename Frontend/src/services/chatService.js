import api from './api';

export const chatService = {
    /**
     * Search photos using natural language
     * @param {string} query - The search query
     * @returns {Promise} - Axios promise with search results
     */
    searchPhotos: (query) => {
        return api.post('/chat/search', { query });
    }
};

export default chatService;
