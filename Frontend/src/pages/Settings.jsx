import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Shield, Cloud, Bot, Bell, Moon, Sun } from 'lucide-react';
import { photoService } from '../services/photoService';

const Settings = () => {
    const [settings, setSettings] = useState({
        theme: localStorage.getItem('theme') || 'light',
        aiModel: localStorage.getItem('aiModel') || 'groq',
        autoProcessing: localStorage.getItem('autoProcessing') === 'true',
        originalQuality: localStorage.getItem('originalQuality') === 'true',
        language: localStorage.getItem('language') || 'English (US)'
    });

    const handleThemeChange = (newTheme) => {
        setSettings({ ...settings, theme: newTheme });
        localStorage.setItem('theme', newTheme);
    };

    const handleAiModelChange = (newModel) => {
        setSettings({ ...settings, aiModel: newModel });
        localStorage.setItem('aiModel', newModel);
    };

    const handleAutoProcessingChange = () => {
        const newValue = !settings.autoProcessing;
        setSettings({ ...settings, autoProcessing: newValue });
        localStorage.setItem('autoProcessing', newValue);
    };

    const handleOriginalQualityChange = () => {
        const newValue = !settings.originalQuality;
        setSettings({ ...settings, originalQuality: newValue });
        localStorage.setItem('originalQuality', newValue);
    };

    const StorageDisplay = () => {
        const [storageUsed, setStorageUsed] = useState(0);
        const maxStorage = 20 * 1024 * 1024 * 1024;

        useEffect(() => {
            const fetchStorageInfo = async () => {
                try {
                    const response = await photoService.getAll();
                    const photos = response.data.data.photos || [];
                    const totalSize = photos.reduce((sum, photo) => sum + (photo.file_size || 0), 0);
                    setStorageUsed(totalSize);
                } catch (err) {
                    console.error('Error fetching storage info:', err);
                }
            };
            fetchStorageInfo();
        }, []);

        const usedGB = (storageUsed / (1024 * 1024 * 1024)).toFixed(1);
        const maxGB = (maxStorage / (1024 * 1024 * 1024)).toFixed(0);
        const usagePercent = Math.min((storageUsed / maxStorage) * 100, 100);

        return (
            <div className="text-right">
                <p className="text-sm font-bold text-gray-900">{usedGB} GB / {maxGB} GB</p>
                <div className="w-32 bg-gray-100 h-1.5 rounded-full mt-1">
                    <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${usagePercent}%` }}></div>
                </div>
            </div>
        );
    };

    const sections = [
        {
            title: 'General',
            icon: SettingsIcon,
            items: [
                {
                    label: 'Appearance', description: 'Choose between light and dark mode.', action: (
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => handleThemeChange('light')}
                                className={`p-1.5 rounded-md transition-all ${settings.theme === 'light' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
                            >
                                <Sun className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleThemeChange('dark')}
                                className={`p-1.5 rounded-md transition-all ${settings.theme === 'dark' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
                            >
                                <Moon className="w-4 h-4" />
                            </button>
                        </div>
                    )
                },
                { label: 'Language', description: 'System language for labels and descriptions.', action: settings.language }
            ]
        },
        {
            title: 'AI Preferences',
            icon: Bot,
            items: [
                {
                    label: 'Default Model', description: 'Select which AI model to use for searches.', action: (
                        <select
                            value={settings.aiModel}
                            onChange={(e) => handleAiModelChange(e.target.value)}
                            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="groq">Groq (Llama 3)</option>
                            <option value="openai">OpenAI (GPT-4)</option>
                            <option value="gemini">Google Gemini</option>
                        </select>
                    )
                },
                {
                    label: 'Auto-Processing', description: 'Automatically categorize photos on upload.', action: (
                        <button
                            onClick={handleAutoProcessingChange}
                            className={`w-12 h-6 rounded-full relative transition-colors ${settings.autoProcessing ? 'bg-blue-600' : 'bg-gray-200'
                                }`}
                        >
                            <div
                                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.autoProcessing ? 'right-1' : 'left-1'
                                    }`}
                            ></div>
                        </button>
                    )
                }
            ]
        },
        {
            title: 'Storage & Data',
            icon: Cloud,
            items: [
                {
                    label: 'Storage Usage', description: 'Monitor your gallery storage space.', action: (
                        <div className="text-right">
                            <p className="text-sm font-bold text-gray-900">
                                {formatSize(stats.total_size)} / {formatSize(stats.storage_limit)}
                            </p>
                            <div className="w-32 bg-gray-100 h-1.5 rounded-full mt-1">
                                <div
                                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(stats.usage_percentage, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    )
                },
                {
                    label: 'Original Quality', description: 'Keep photos in their original resolution.', action: (
                        <button
                            onClick={handleOriginalQualityChange}
                            className={`w-12 h-6 rounded-full relative transition-colors ${settings.originalQuality ? 'bg-blue-600' : 'bg-gray-200'
                                }`}
                        >
                            <div
                                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.originalQuality ? 'right-1' : 'left-1'
                                    }`}
                            ></div>
                        </button>
                    )
                }
            ]
        }
    ];

    return (
        <main className="flex-1 p-8 bg-gray-50/30 overflow-y-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-500">Manage your gallery preferences and AI configuration.</p>
            </header>

            <div className="max-w-4xl space-y-6 pb-12">
                {sections.map((section, idx) => (
                    <div key={idx} className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                <section.icon className="w-5 h-5" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">{section.title}</h3>
                        </div>

                        <div className="space-y-6">
                            {section.items.map((item, itemIdx) => (
                                <div key={itemIdx} className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0">
                                    <div className="max-w-md">
                                        <p className="font-bold text-gray-900 mb-1">{item.label}</p>
                                        <p className="text-sm text-gray-500">{item.description}</p>
                                    </div>
                                    <div>
                                        {typeof item.action === 'string' ? (
                                            <span className="text-sm font-semibold text-gray-600">{item.action}</span>
                                        ) : item.action}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                <div className="p-6 bg-blue-600 rounded-3xl text-white flex items-center justify-between">
                    <div>
                        <h4 className="font-bold text-lg">Need more storage?</h4>
                        <p className="text-white/80 text-sm">Upgrade your plan to get unlimited AI processing.</p>
                    </div>
                    <button className="px-6 py-2 bg-white text-blue-600 font-bold rounded-xl shadow-lg shadow-black/10 hover:scale-105 transition-transform">
                        Upgrade
                    </button>
                </div>
            </div>
        </main>
    );
};

export default Settings;
