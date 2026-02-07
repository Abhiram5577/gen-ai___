import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, Image, Users, MessageSquare, Settings, FolderHeart } from 'lucide-react';
import clsx from 'clsx';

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

            <div className="mt-auto px-6 py-4">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-4 text-white">
                    <p className="text-sm font-medium mb-1">Storage Used</p>
                    <div className="w-full bg-white/30 h-1.5 rounded-full mb-2">
                        <div className="bg-white h-1.5 rounded-full w-[70%]"></div>
                    </div>
                    <p className="text-xs opacity-90">14.2 GB / 20 GB</p>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
