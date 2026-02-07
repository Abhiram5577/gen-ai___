import React, { useState, useEffect } from 'react';
import { Users, User, ArrowRight, Loader2, RefreshCw, Info } from 'lucide-react';
import { faceService } from '../services/faceService';
import { Link } from 'react-router-dom';

const FaceManager = () => {
    const [people, setPeople] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await faceService.getAll();
            if (response.data.success) {
                setPeople(response.data.data.people);
                setStats(response.data.data.statistics);
            }
        } catch (err) {
            console.error('Error fetching faces:', err);
            setError('Failed to load recognized people.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleProcessFaces = async () => {
        setProcessing(true);
        try {
            const response = await faceService.detectFaces();
            if (response.data.success) {
                await fetchData();
            }
        } catch (err) {
            console.error('Error processing faces:', err);
        } finally {
            setProcessing(false);
        }
    };

    if (loading && !people.length) {
        return (
            <div className="flex-1 flex items-center justify-center bg-gray-50/30">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
        );
    }

    return (
        <main className="flex-1 p-8 bg-gray-50/30 overflow-y-auto">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">People</h1>
                    <p className="text-gray-500">Faces recognized and organized by AI.</p>
                </div>
                <button
                    onClick={handleProcessFaces}
                    disabled={processing}
                    className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-blue-300 transition-all shadow-sm disabled:opacity-50"
                >
                    {processing ? (
                        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    ) : (
                        <RefreshCw className="w-5 h-5 text-blue-600" />
                    )}
                    {processing ? 'Processing...' : 'Identify People'}
                </button>
            </header>

            {/* Stats Summary */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                        <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">Total Faces</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.total_faces}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                        <p className="text-xs text-green-600 font-bold uppercase tracking-wider mb-1">Identified</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.identified}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                        <p className="text-xs text-amber-600 font-bold uppercase tracking-wider mb-1">Unidentified</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.unidentified}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                        <p className="text-xs text-purple-600 font-bold uppercase tracking-wider mb-1">Unique People</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.unique_people}</p>
                    </div>
                </div>
            )}

            {people.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {people.map((person, idx) => (
                        <Link
                            key={idx}
                            to={`/faces/${encodeURIComponent(person.name)}`}
                            className="group bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all text-center"
                        >
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center mx-auto mb-4 group-hover:from-blue-500 group-hover:to-indigo-600 transition-colors">
                                <User className="w-10 h-10 text-blue-400 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors truncate">
                                {person.name}
                            </h3>
                            <p className="text-sm text-gray-500">{person.photo_count} photos</p>
                            <div className="mt-4 flex items-center justify-center text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-xs font-bold mr-1">View photos</span>
                                <ArrowRight className="w-3 h-3" />
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-100">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Users className="w-10 h-10 text-gray-300" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No people identified yet</h3>
                    <p className="text-gray-500 max-w-sm mx-auto mb-8 text-center px-4">
                        Our AI can automatically recognize faces in your photos. <br />
                        Click the <b>"Identify People"</b> button above to start.
                    </p>
                    <div className="flex items-center justify-center gap-2 p-4 bg-blue-50 text-blue-700 rounded-2xl max-w-sm mx-auto text-sm">
                        <Info className="w-4 h-4" />
                        <span>Faces will be grouped by similarity</span>
                    </div>
                </div>
            )}
        </main>
    );
};

export default FaceManager;
