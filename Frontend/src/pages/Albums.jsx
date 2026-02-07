import React, { useState, useEffect } from 'react';
import { FolderHeart, Image as ImageIcon, Plus, Loader2, ArrowRight } from 'lucide-react';
import { albumService } from '../services/albumService';
import { Link } from 'react-router-dom';

const Albums = () => {
    const [albums, setAlbums] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAlbums = async () => {
            try {
                const response = await albumService.getAll();
                if (response.data.success) {
                    setAlbums(response.data.data.albums);
                }
            } catch (err) {
                console.error('Error fetching albums:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAlbums();
    }, []);

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-gray-50/30">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
        );
    }

    return (
        <main className="flex-1 p-8 bg-gray-50/30 overflow-y-auto">
            <header className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Albums</h1>
                    <p className="text-gray-500">Organized collections of your memories.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-md">
                    <Plus className="w-5 h-5" />
                    New Album
                </button>
            </header>

            {albums.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {albums.map((album) => (
                        <Link
                            key={album.id}
                            to={`/albums/${album.id}`}
                            className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:shadow-blue-500/5 transition-all"
                        >
                            <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                                {album.cover_photo_url ? (
                                    <img
                                        src={album.cover_photo_url}
                                        alt={album.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                                        <ImageIcon className="w-12 h-12" />
                                    </div>
                                )}
                                <div className="absolute top-4 left-4">
                                    <div className="px-3 py-1 bg-black/50 backdrop-blur-md rounded-full text-[10px] font-bold text-white uppercase tracking-wider">
                                        {album.type || 'Manual'}
                                    </div>
                                </div>
                            </div>
                            <div className="p-6">
                                <h3 className="font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors truncate">
                                    {album.name}
                                </h3>
                                <p className="text-sm text-gray-500 flex items-center gap-2">
                                    <span>{album.photo_count || 0} photos</span>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                    <span>Updated {new Date(album.updated_at).toLocaleDateString()}</span>
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-3xl p-16 text-center border-2 border-dashed border-gray-100">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FolderHeart className="w-10 h-10 text-gray-300" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No albums created yet</h3>
                    <p className="text-gray-500 max-w-sm mx-auto mb-8">
                        Group your photos into albums or let our AI create smart albums for you based on events and themes.
                    </p>
                    <button className="px-8 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20">
                        Create Your First Album
                    </button>
                </div>
            )}
        </main>
    );
};

export default Albums;
