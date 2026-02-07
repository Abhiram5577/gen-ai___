import React from 'react';
import { Link } from 'react-router-dom';
import { Search, User } from 'lucide-react'; // Assuming lucide-react is installed

const Navbar = () => {
    return (
        <nav className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between sticky top-0 z-10 w-full">
            <div className="flex items-center gap-4">
                <Link to="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Gen AI Gallery
                </Link>
            </div>

            <div className="flex-1 max-w-xl mx-8 hidden md:block">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search photos, people, or places..."
                        className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-100 border-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all outline-none"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <Link
                    to="/profile"
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <User className="w-6 h-6 text-gray-600" />
                </Link>
            </div>
        </nav>
    );
};

export default Navbar;
