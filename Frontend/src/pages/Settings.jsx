import React, { useState } from 'react';
import { Settings as SettingsIcon, Shield, Cloud, Bot, Bell, Moon, Sun } from 'lucide-react';

const Settings = () => {
    const [theme, setTheme] = useState('light');
    const [aiModel, setAiModel] = useState('groq');

    const sections = [
        {
            title: 'General',
            icon: SettingsIcon,
            items: [
                {
                    label: 'Appearance', description: 'Choose between light and dark mode.', action: (
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => setTheme('light')}
                                className={`p-1.5 rounded-md transition-all ${theme === 'light' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
                            >
                                <Sun className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setTheme('dark')}
                                className={`p-1.5 rounded-md transition-all ${theme === 'dark' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
                            >
                                <Moon className="w-4 h-4" />
                            </button>
                        </div>
                    )
                },
                { label: 'Language', description: 'System language for labels and descriptions.', action: 'English (US)' }
            ]
        },
        {
            title: 'AI Preferences',
            icon: Bot,
            items: [
                {
                    label: 'Default Model', description: 'Select which AI model to use for searches.', action: (
                        <select
                            value={aiModel}
                            onChange={(e) => setAiModel(e.target.value)}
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
                        <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                        </div>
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
                            <p className="text-sm font-bold text-gray-900">14.2 GB / 20 GB</p>
                            <div className="w-32 bg-gray-100 h-1.5 rounded-full mt-1">
                                <div className="bg-blue-600 h-1.5 rounded-full w-[70%]"></div>
                            </div>
                        </div>
                    )
                },
                {
                    label: 'Original Quality', description: 'Keep photos in their original resolution.', action: (
                        <div className="w-12 h-6 bg-gray-200 rounded-full relative cursor-pointer">
                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                        </div>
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
