import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { PhotoProvider } from './context/PhotoContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Gallery from './pages/Gallery';
import Albums from './pages/Albums';
import FaceManager from './pages/FaceManager';
import ChatSearch from './pages/ChatSearch';
import Settings from './pages/Settings';
import Profile from './pages/Profile';

// Layout wrapper for all pages
const MainLayout = ({ children }) => (
    <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
            <Sidebar />
            <div className="flex-1 overflow-y-auto bg-white">
                {children}
            </div>
        </div>
    </div>
);

// Component to handle layout and routes
const AppContent = () => {
    return (
        <MainLayout>
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/albums" element={<Albums />} />
                <Route path="/faces" element={<FaceManager />} />
                <Route path="/chat" element={<ChatSearch />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/login" element={<Login />} />
            </Routes>
        </MainLayout>
    );
};

function App() {
    return (
        <Router>
            <PhotoProvider>
                <AppContent />
            </PhotoProvider>
        </Router>
    );
}

export default App;
