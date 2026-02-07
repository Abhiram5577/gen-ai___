import React, { useState, useEffect } from 'react';
import { ArrowRight, Image, Users, FolderHeart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { photoService } from '../services/photoService';
import { faceService } from '../services/faceService';
import { albumService } from '../services/albumService';
import PhotoCard from '../components/PhotoCard';

const StatCard = ({ label, count, icon: Icon, color, to }) => (
    <Link to={to} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${color} bg-opacity-10 group-hover:bg-opacity-20 transition-colors`}>
                <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
            </div>
            <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-gray-500 transition-colors" />
        </div>
        <h3 className="text-3xl font-bold text-gray-900 mb-1">{count}</h3>
        <p className="text-gray-500 font-medium">{label}</p>
    </Link>
);

const Dashboard = () => {
    const [recentPhotos, setRecentPhotos] = useState([]);
    const [stats, setStats] = useState({
        totalPhotos: 0,
        peopleCount: 0,
        albumCount: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                // Fetch recent photos and stats in parallel
                const [photosRes, facesRes, albumsRes] = await Promise.allSettled([
                    photoService.getRecent(4),
                    faceService.getAll(),
                    albumService.getAll()
                ]);

                const photos = photosRes.status === 'fulfilled' ? photosRes.value.data.data.photos : [];
                const facesData = facesRes.status === 'fulfilled' ? facesRes.value.data.data : { people: [], statistics: { total_faces: 0 } };
                const albums = albumsRes.status === 'fulfilled' ? albumsRes.value.data.data.albums : [];

                setRecentPhotos(photos);

                // Get total photo count (we might need a separate total count if getRecent is limited)
                // For now, if we don't have a stats endpoint, we'll try to get all if count is small
                let totalPhotos = photos.length;
                if (photosRes.status === 'fulfilled' && photosRes.value.data.data.total !== undefined) {
                    totalPhotos = photosRes.value.data.data.total;
                }

                setStats({
                    totalPhotos: totalPhotos,
                    peopleCount: facesData.people.length || 0,
                    albumCount: albums.length || 0
                });
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <main className="flex-1 p-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h1>
                <p className="text-gray-500">Here's what's happening in your gallery.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <StatCard
                    label="Total Photos"
                    count={stats.totalPhotos.toLocaleString()}
                    icon={Image}
                    color="bg-blue-500"
                    to="/gallery"
                />
                <StatCard
                    label="People Identified"
                    count={stats.peopleCount}
                    icon={Users}
                    color="bg-purple-500"
                    to="/faces"
                />
                <StatCard
                    label="Smart Albums"
                    count={stats.albumCount}
                    icon={FolderHeart}
                    color="bg-pink-500"
                    to="/albums"
                />
            </div>

            <section>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Recent Uploads</h2>
                    <Link to="/gallery" className="text-blue-600 font-medium hover:text-blue-700">View All</Link>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-64 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                ) : recentPhotos.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {recentPhotos.map(photo => (
                            <PhotoCard key={photo.id} photo={photo} />
                        ))}
                    </div>
                ) : (
                    <div className="bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 h-64 flex items-center justify-center text-gray-400">
                        No recent photos
                    </div>
                )}
            </section>
        </main>
    );
};

export default Dashboard;
