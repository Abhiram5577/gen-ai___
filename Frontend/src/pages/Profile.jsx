import React, { useState, useEffect } from 'react';
import { User, Mail, Shield, Camera, Edit2 } from 'lucide-react';
import { authService } from '../services/authService';
import { photoService } from '../services/photoService';

const Profile = () => {
    const user = authService.getCurrentUser();
    const [stats, setStats] = useState({
        photos: 0,
        albums: 0,
        people: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const photosRes = await photoService.getAll();
                setStats(prev => ({ ...prev, photos: photosRes.data.data.total || 0 }));
            } catch (err) {
                console.error('Error fetching profile stats:', err);
            }
        };
        fetchStats();
    }, []);

    return (
        <main className="flex-1 p-8 bg-gray-50/30 overflow-y-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
                <p className="text-gray-500">Manage your account information.</p>
            </header>

            <div className="max-w-4xl space-y-8">
                {/* Profile Header Card */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-8">
                    <div className="relative group">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg shadow-blue-500/20">
                            {user?.name?.charAt(0) || 'G'}
                        </div>
                        <button className="absolute bottom-1 right-1 p-2 bg-white rounded-full shadow-md border border-gray-100 text-gray-600 hover:text-blue-600 transition-colors">
                            <Camera className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-1 text-center md:text-left">
                        <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
                            <h2 className="text-2xl font-bold text-gray-900">{user?.name || 'Guest User'}</h2>
                            <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                                <Edit2 className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="text-gray-500 mb-6">{user?.email || 'guest@example.com'}</p>

                        <div className="flex flex-wrap justify-center md:justify-start gap-4">
                            <div className="px-4 py-2 bg-blue-50 rounded-xl">
                                <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">Status</p>
                                <p className="text-sm font-bold text-blue-900">{user?.isGuest ? 'Guest Mode' : 'Authenticated'}</p>
                            </div>
                            <div className="px-4 py-2 bg-purple-50 rounded-xl">
                                <p className="text-xs text-purple-600 font-semibold uppercase tracking-wider mb-1">Plan</p>
                                <p className="text-sm font-bold text-purple-900">Free Tier</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h4 className="text-gray-500 text-sm font-medium mb-2">Your Gallery</h4>
                        <div className="text-2xl font-bold text-gray-900">{stats.photos} Photos</div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h4 className="text-gray-500 text-sm font-medium mb-2">Organized</h4>
                        <div className="text-2xl font-bold text-gray-900">{stats.albums} Albums</div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h4 className="text-gray-500 text-sm font-medium mb-2">Face Tags</h4>
                        <div className="text-2xl font-bold text-gray-900">{stats.people} People</div>
                    </div>
                </div>

                {/* Account Details */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">
                    <h3 className="text-xl font-bold text-gray-900">Account Details</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gray-100 rounded-xl text-gray-500">
                                <Mail className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Primary Email</p>
                                <p className="font-semibold">{user?.email || 'guest@example.com'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gray-100 rounded-xl text-gray-500">
                                <Shield className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Account Security</p>
                                <p className="font-semibold">Standard</p>
                            </div>
                        </div>
                    </div>
                </div>

                {!user?.isGuest && (
                    <button
                        onClick={() => { authService.logout(); window.location.href = '/login'; }}
                        className="w-full py-4 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-colors"
                    >
                        Sign Out
                    </button>
                )}
            </div>
        </main>
    );
};

export default Profile;
