import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, Image, Users, MessageSquare, Settings, FolderHeart } from 'lucide-react';
import clsx from 'clsx';
import { photoService } from '../services/photoService';

const StorageInfo = () => {
    const [stats, setStats] = useState({ usage_percentage: 0, total_size: 0, storage_limit: 20 * 1024 * 1024 * 1024 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await photoService.getStats();
                if (response.data.success) {
                    setStats(response.data.data);
                }
            } catch (err) {
                console.error('Error fetching storage stats:', err);
            }
        };

        fetchStats();
    }, []);

    const formatSize = (bytes) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    return (
        <div className="mt-auto px-6 py-4">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-4 text-white">
                <p className="text-sm font-medium mb-1">Storage Used</p>
                <div className="w-full bg-white/30 h-1.5 rounded-full mb-2">
                    <div
                        className="bg-white h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(stats.usage_percentage, 100)}%` }}
                    ></div>
                </div>
                <p className="text-xs opacity-90">
                    {formatSize(stats.total_size)} / {formatSize(stats.storage_limit)}
                </p>
            </div>
        </div>
    );
};

const Sidebar = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Dashboard', icon: LayoutGrid },
        { path: '/gallery', label: 'Gallery', icon: Image },
        { path: '/albums', label: 'Albums', icon: FolderHeart },
        { path: '/faces', label: 'People', icon: Users },
        { path: '/chat', label: 'AI Search', icon: MessageSquare },
        { path: '/settings', label: 'Settings', icon: Settings },
    ];

    return (
        <aside className="w-64 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] sticky top-16 hidden md:flex flex-col py-6">
            <div className="px-4 space-y-2">
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={clsx(
                            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium",
                            location.pathname === item.path
                                ? "bg-blue-50 text-blue-600"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )}
                    >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                    </Link>
                ))}
            </div>

            <StorageInfo />
        </aside>
    );
};

export default Sidebar;
