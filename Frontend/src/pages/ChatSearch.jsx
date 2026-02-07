import React, { useState } from 'react';
import { chatService } from '../services/chatService';
import { albumService } from '../services/albumService';
import { FolderPlus, CheckCircle2, Sparkles, Loader2, MapPin, Calendar, Users, Tag, Send, Image } from 'lucide-react';
import PhotoCard from '../components/PhotoCard';

const ChatSearch = () => {
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [isOrganizing, setIsOrganizing] = useState(false);
    const [orgSuccess, setOrgSuccess] = useState(false);
    const [searchResults, setSearchResults] = useState(null);
    const [suggestions] = useState([
        { icon: MapPin, text: "Photos from beach vacation", category: "Location" },
        { icon: Calendar, text: "Last Christmas celebration", category: "Time" },
        { icon: Users, text: "Group photos with family", category: "People" },
        { icon: Tag, text: "Sunset landscapes", category: "Theme" },
    ]);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        setIsSearching(true);
        setSearchResults(null);
        setOrgSuccess(false);

        try {
            const response = await chatService.searchPhotos(query);
            if (response.data.success) {
                setSearchResults(response.data.data);
            } else {
                console.error('Search failed:', response.data.message);
            }
        } catch (err) {
            console.error('Search error:', err);
        } finally {
            setIsSearching(false);
        }
    };

    const handleOrganize = async () => {
        if (!searchResults) return;

        setIsOrganizing(true);
        try {
            // Collect all photo IDs from all categories
            const photoIds = [];
            searchResults.categories.forEach(cat => {
                cat.photos.forEach(p => photoIds.push(p.id));
            });

            if (photoIds.length === 0) return;

            // Create album
            const albumData = {
                name: query.charAt(0).toUpperCase() + query.slice(1),
                description: `Automatically organized from AI search: "${query}"`,
                photo_ids: photoIds
            };

            const response = await albumService.create(albumData);
            if (response.data.success) {
                setOrgSuccess(true);
                // Reset after 3 seconds
                setTimeout(() => setOrgSuccess(false), 3000);
            }
        } catch (err) {
            console.error('Error organizing album:', err);
        } finally {
            setIsOrganizing(false);
        }
    };

    const handleSuggestionClick = (text) => {
        setQuery(text);
        // Automatically trigger search on suggestion click
        const fakeEvent = { preventDefault: () => { } };
        setTimeout(() => handleSearch(fakeEvent), 0);
    };

    return (
        <main className="flex-1 flex flex-col relative bg-gradient-to-b from-gray-50 to-white overflow-hidden">
            {/* Results Area */}
            <div className="flex-1 overflow-y-auto p-8">
                {!searchResults && !isSearching ? (
                    <div className="max-w-3xl mx-auto text-center pt-12">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full mb-6">
                            <Sparkles className="w-5 h-5 text-blue-600" />
                            <span className="text-sm font-medium text-blue-600">AI-Powered Search</span>
                        </div>

                        <h1 className="text-4xl font-bold text-gray-900 mb-4">
                            Find Your Photos with AI
                        </h1>
                        <p className="text-lg text-gray-500 mb-10 max-w-xl mx-auto">
                            Describe what you're looking for in natural language. Our AI understands scenes, emotions, places, and people.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
                            {suggestions.map((suggestion, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSuggestionClick(suggestion.text)}
                                    className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all text-left group"
                                >
                                    <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-blue-50 transition-colors">
                                        <suggestion.icon className="w-5 h-5 text-gray-500 group-hover:text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700 group-hover:text-gray-900">{suggestion.text}</p>
                                        <p className="text-xs text-gray-400">{suggestion.category}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : isSearching ? (
                    <div className="flex flex-col items-center justify-center h-full">
                        <div className="relative">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 animate-pulse" />
                            <Loader2 className="w-8 h-8 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin" />
                        </div>
                        <p className="mt-6 text-lg text-gray-600">AI is analyzing your photos...</p>
                        <p className="text-sm text-gray-400">Searching for "{query}"</p>
                    </div>
                ) : searchResults && (
                    <div className="max-w-6xl mx-auto">
                        {/* AI Insights */}
                        <div className="mb-8 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100">
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <Sparkles className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">AI Insights for "{searchResults.query}"</h3>
                                    <ul className="space-y-1">
                                        {(searchResults.ai_insights || searchResults.aiInsights || []).map((insight, idx) => (
                                            <li key={idx} className="text-sm text-gray-600 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                                                {insight}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Organization Action */}
                        <div className="mb-10 flex items-center justify-between p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <div>
                                <h3 className="font-bold text-gray-900 truncate max-w-md">Organize results for "{searchResults.query}"</h3>
                                <p className="text-sm text-gray-500">Create an album with these matching photos</p>
                            </div>
                            <button
                                onClick={handleOrganize}
                                disabled={isOrganizing || orgSuccess}
                                className={`flex items-center gap-2 px-6 py-3 font-bold rounded-xl transition-all ${orgSuccess
                                        ? 'bg-green-50 text-green-600 border border-green-200'
                                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20'
                                    }`}
                            >
                                {isOrganizing ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : orgSuccess ? (
                                    <CheckCircle2 className="w-5 h-5" />
                                ) : (
                                    <FolderPlus className="w-5 h-5" />
                                )}
                                {isOrganizing ? 'Organizing...' : orgSuccess ? 'Album Created!' : 'Organize into Album'}
                            </button>
                        </div>

                        {/* Organized Results */}
                        {searchResults.categories.map((category, idx) => (
                            <div key={idx} className="mb-10">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-gray-900">{category.name}</h2>
                                    <span className="text-sm text-gray-500">{category.photos.length} photos</span>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {category.photos.map(photo => (
                                        <div key={photo.id} className="relative">
                                            <PhotoCard photo={photo} />
                                            <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg">
                                                <span className="text-xs text-white font-medium">{photo.relevance}% match</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <button
                            onClick={() => setSearchResults(null)}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                        >
                            ← New Search
                        </button>
                    </div>
                )}
            </div>

            {/* Search Input */}
            <div className="p-6 bg-white/80 backdrop-blur-lg border-t border-gray-200">
                <form onSubmit={handleSearch} className="max-w-3xl mx-auto relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                        <Image className="w-5 h-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Describe the photo you're looking for..."
                        className="w-full pl-12 pr-14 py-4 rounded-2xl bg-gray-100 border-2 border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-lg outline-none"
                        disabled={isSearching}
                    />
                    <button
                        type="submit"
                        disabled={isSearching || !query.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </button>
                </form>
            </div>
        </main>
    );
};

export default ChatSearch;
