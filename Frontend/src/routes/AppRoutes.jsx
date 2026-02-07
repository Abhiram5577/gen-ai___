import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import Gallery from '../pages/Gallery';
import Albums from '../pages/Albums';
import FaceManager from '../pages/FaceManager';
import ChatSearch from '../pages/ChatSearch';
import Settings from '../pages/Settings';

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/faces/:personName" element={<Gallery />} />
            <Route path="/albums" element={<Albums />} />
            <Route path="/faces" element={<FaceManager />} />
            <Route path="/chat" element={<ChatSearch />} />
            <Route path="/settings" element={<Settings />} />
            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default AppRoutes;
