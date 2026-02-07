import { useState } from 'react';
import { chatService } from '../services/chatService';

export const useChat = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const search = async (query) => {
        setLoading(true);
        try {
            const response = await chatService.search(query);
            setResults(response.data);
        } finally {
            setLoading(false);
        }
    };

    return { results, loading, search };
};
