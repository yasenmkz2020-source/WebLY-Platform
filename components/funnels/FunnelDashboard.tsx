import React, { useState } from 'react';
import {
    LayoutDashboard, Layers, GitMerge, FileText, CheckSquare,
    Settings, ArrowRight, Menu, Bell, Search, Plus, BarChart3
} from 'lucide-react';
import { Header } from '../Header';
import { motion } from 'framer-motion';
import { UpsellDashboard } from '../upsell/UpsellDashboard';
import { FunnelList } from '../FunnelList';
import { FunnelAnalytics } from '../FunnelAnalytics';
import { Funnel } from '../../funnelTypes';

interface FunnelSidebarProps {
    activeView: string;
    setActiveView: (view: string) => void;
    onExit: () => void;
    sidebarOpen: boolean;
}

const FunnelSidebar: React.FC<FunnelSidebarProps> = ({ activeView, setActiveView, onExit, sidebarOpen }) => {

    const menuItems = [
        { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard size={20} /> },
        { id: 'all-funnels', label: 'جميع القمع', icon: <Layers size={20} /> },
        { id: 'analytics', label: 'التحليلات', icon: <BarChart3 size={20} /> },
        { id: 'upsells', label: 'قمع الترقيات', icon: <GitMerge size={20} /> },
        { id: 'leads', label: 'العملاء المتوقعين', icon: <CheckSquare size={20} /> },
        { id: 'templates', label: 'القوالب', icon: <FileText size={20} /> },
        { id: 'settings', label: 'الإعدادات', icon: <Settings size={20} /> },
    ];

    return (
        <aside className={`fixed top-0 right-0 h-screen bg-[#1e1b4b] text-white shadow-xl z-50 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-[260px]' : 'w-[70px]'}`}>
            {/* Header */}
            <div className="h-16 flex items-center px-4 border-b border-white/10">
                <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-lg flex items-center justify-center shrink-0">
                    <Layers size={18} />
                </div>
                <span className={`font-bold text-lg mr-3 transition-opacity ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
                    قمع المبيعات
                </span>
            </div>

            {/* Back Button */}
            <div className="p-3 border-b border-white/10">
                <button
                    onClick={onExit}
                    className="w-full flex items-center gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors text-sm font-medium"
                    title="العودة للوحة التحكم"
                >
                    <ArrowRight size={16} />
                    <span className={`${sidebarOpen ? 'block' : 'hidden'}`}>خروج</span>
                </button>
            </div>

            {/* Menu */}
            <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
                {menuItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveView(item.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all relative group
                            ${activeView === item.id
                                ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/50'
                                : 'text-gray-400 hover:bg-white/5 hover:text-white'
                            }
                        `}
                        title={!sidebarOpen ? item.label : ''}
                    >
                        <span className="shrink-0">{item.icon}</span>
                        <span className={`font-medium transition-all ${sidebarOpen ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>
                            {item.label}
                        </span>
                        {activeView === item.id && !sidebarOpen && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-violet-400 rounded-r-full"></div>
                        )}
                    </button>
                ))}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-xs font-bold text-violet-300">
                        ME
                    </div>
                    <div className={`overflow-hidden transition-all ${sidebarOpen ? 'block' : 'hidden'}`}>
                        <div className="text-sm font-bold truncate">المستخدم</div>
                        <div className="text-xs text-gray-500 truncate">Pro Plan</div>
                    </div>
                </div>
            </div>
        </aside>
    );
};

const FunnelOverview: React.FC<{ onNavigate: (view: string) => void; onCreateClick: () => void; }> = ({ onNavigate, onCreateClick }) => {
    return (
        <div className="p-8 animate-in fade-in duration-500">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">نظرة عامة على الأقماع</h2>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
                            <Layers size={24} />
                        </div>
                        <button onClick={onCreateClick} className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full hover:bg-green-200 transition-colors">+2 جديد</button>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">12</div>
                    <div className="text-sm text-gray-500">إجمالي الأقماع النشطة</div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                            <GitMerge size={24} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">850</div>
                    <div className="text-sm text-gray-500">زيارات اليوم</div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                            <CheckSquare size={24} />
                        </div>
                        <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full">+5%</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">42</div>
                    <div className="text-sm text-gray-500">تحويلات ناجحة</div>
                </div>
            </div>

            {/* Recent Activity & Funnels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-gray-900">الأقماع النشطة مؤخرًا</h3>
                        <button onClick={() => onNavigate('all-funnels')} className="text-violet-600 text-sm font-bold hover:underline">عرض الكل</button>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="p-4 hover:bg-gray-50 flex items-center justify-between transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                                        <Layers size={20} className="text-gray-500" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-sm text-gray-900">عرض الجمعة البيضاء</div>
                                        <div className="text-xs text-gray-500">تم التحديث منذ ساعتين</div>
                                    </div>
                                </div>
                                <button className="p-2 text-gray-400 hover:text-violet-600">
                                    <Settings size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="font-bold text-lg text-gray-900">نشاط حديث</h3>
                    </div>
                    <div className="p-6">
                        <div className="space-y-6">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex gap-4">
                                    <div className="mt-1 relative">
                                        <div className="w-2 h-2 rounded-full bg-violet-600"></div>
                                        {i !== 3 && <div className="absolute top-2 right-[3px] w-[2px] h-10 bg-gray-100"></div>}
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-800">تم نشر صفحة <span className="font-bold">Landing Page A</span></p>
                                        <span className="text-xs text-gray-400">قبل 30 دقيقة • بواسطة أحمد</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};



export const FunnelDashboard: React.FC<{
    onExit: () => void;
    onCreateFunnel: () => void;
    onNavigateToFunnel: (funnel: Funnel) => void;
}> = ({ onExit, onCreateFunnel, onNavigateToFunnel }) => {
    const [activeView, setActiveView] = useState('overview');
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex" dir="rtl">
            <FunnelSidebar
                activeView={activeView}
                setActiveView={setActiveView}
                onExit={onExit}
                sidebarOpen={sidebarOpen}
            />

            <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'mr-[260px]' : 'mr-[70px]'}`}>
                {/* Top Bar using Header Component */}
                <Header onAddFunnel={onCreateFunnel} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

                {/* Main Content */}
                <main className="min-h-[calc(100vh-64px)]">
                    {activeView === 'overview' && <FunnelOverview onNavigate={(view) => setActiveView(view)} onCreateClick={onCreateFunnel} />}
                    {activeView === 'all-funnels' && (
                        <div className="p-8">
                            <FunnelList
                                onCreateClick={onCreateFunnel}
                                onNavigate={onNavigateToFunnel}
                            />
                        </div>
                    )}
                    {activeView === 'upsells' && <UpsellDashboard />}
                    {activeView === 'analytics' && (
                        <div className="p-8">
                            <FunnelAnalytics />
                        </div>
                    )}
                    {activeView === 'leads' && (
                        <div className="p-8 text-center text-gray-500">
                            <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
                                <CheckSquare size={40} className="text-gray-400" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">العملاء المتوقعين</h2>
                            <p>جاري العمل على تطوير نظام إدارة العملاء...</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};
