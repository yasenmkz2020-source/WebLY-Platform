"use client";
import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CreateFunnelModal } from './CreateFunnelModal';
import { OnboardingTour } from './OnboardingTour';
import { UpsellDashboard } from './upsell/UpsellDashboard';
import { FunnelDashboard } from './funnels/FunnelDashboard';
import { FunnelData } from '../types';
import { Lightbulb } from 'lucide-react';
import { useHints } from './SmartHint';
import { ProfileSettings } from './ProfileSettings';
import { SecuritySettings } from './SecuritySettings';
import { ScheduledReports } from './ScheduledReports';

// Restoring MainDashboard to manage its own layout (Phase 3 state)
// Note: Imports might need adjustment if files were moved, but based on history this seems correct.

interface MainDashboardProps {
    onLogout: () => void;
    userEmail?: string | null;
    onNavigateToEditor?: (funnelData?: FunnelData) => void;
    onNavigateToManage?: (funnel: any) => void;
}

const SettingsSection: React.FC<any> = ({ userAvatar, userEmail, onUpdateAvatar }) => {
    const [activeTab, setActiveTab] = React.useState('profile');
    return (
        <div className="space-y-6">
            <div className="flex gap-4 border-b border-gray-200 dark:border-gray-700 pb-1">
                <button onClick={() => setActiveTab('profile')} className={`pb-3 px-2 font-bold transition-colors ${activeTab === 'profile' ? 'text-violet-600 border-b-2 border-violet-600' : 'text-gray-500 hover:text-gray-700'}`}>الملف الشخصي</button>
                <button onClick={() => setActiveTab('security')} className={`pb-3 px-2 font-bold transition-colors ${activeTab === 'security' ? 'text-violet-600 border-b-2 border-violet-600' : 'text-gray-500 hover:text-gray-700'}`}>الأمان</button>
                <button onClick={() => setActiveTab('reports')} className={`pb-3 px-2 font-bold transition-colors ${activeTab === 'reports' ? 'text-violet-600 border-b-2 border-violet-600' : 'text-gray-500 hover:text-gray-700'}`}>التقارير المجدولة</button>
            </div>
            {activeTab === 'profile' && <ProfileSettings currentAvatar={userAvatar} userEmail={userEmail} onUpdateAvatar={onUpdateAvatar} />}
            {activeTab === 'security' && <SecuritySettings userEmail={userEmail} />}
            {activeTab === 'reports' && <ScheduledReports />}
        </div>
    );
};

export const MainDashboard: React.FC<MainDashboardProps> = ({ onLogout, userEmail, onNavigateToEditor, onNavigateToManage }) => {
    const [sidebarHidden, setSidebarHidden] = useState(false);
    const [activeMenu, setActiveMenu] = useState('لوحة التحكم');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [userAvatar, setUserAvatar] = useState<string>('');
    const [subdomain] = useState('username.webly.ly');
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    return (
        <div className="min-h-screen bg-[#F7F8FC] font-[Cairo] text-gray-900 transition-colors dark:bg-gray-900 dark:text-gray-100 flex overflow-hidden relative" dir="rtl">
            <Sidebar
                activeMenu={activeMenu}
                setActiveMenu={setActiveMenu}
                sidebarHidden={sidebarHidden}
                userAvatar={userAvatar}
                userEmail={userEmail || undefined}
                onLogout={onLogout}
                onToggleSidebar={() => setSidebarHidden(!sidebarHidden)}
                onShowFunnelHub={() => setActiveMenu('قمع المبيعات')}
            />

            <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarHidden ? 'mr-[80px]' : 'mr-[280px]'}`} >
                <Header
                    onAddFunnel={() => setIsCreateModalOpen(true)}
                    toggleSidebar={() => setSidebarHidden(!sidebarHidden)}
                />

                <main className="p-6 md:p-10 flex-1 overflow-y-auto">
                    {activeMenu === 'لوحة التحكم' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                            <div className="flex justify-between items-end">
                                <div>
                                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-linear-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300">
                                        لوحة التحكم
                                    </h1>
                                    <p className="text-slate-500 mt-2">نظرة شاملة على أداء أعمالك اليوم.</p>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 text-sm font-bold rounded-full border border-green-100/50 shadow-sm animate-pulse-green">
                                    <span className="relative flex h-3 w-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                    </span>
                                    مباشر
                                </div>
                            </div>

                            {/* Premium Metric Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                {[
                                    { title: "إجمالي المبيعات", value: "LYD 12,450", change: "+12%", trend: "up", icon: "$", color: "violet" },
                                    { title: "العملاء الجدد", value: "154", change: "+5%", trend: "up", icon: "Users", color: "blue" },
                                    { title: "معدل التحويل", value: "3.2%", change: "-0.5%", trend: "down", icon: "%", color: "indigo" },
                                    { title: "الزيارات النشطة", value: "85", change: "Live", trend: "neutral", icon: "Eye", color: "emerald" }
                                ].map((stat, idx) => (
                                    <div key={idx} className="group relative bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-white/20 shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden cursor-default hover-glow">
                                        {/* Inner Glow & Shine */}
                                        <div className="absolute inset-0 bg-linear-to-br from-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                                        <div className="absolute top-0 left-0 w-full h-full bg-linear-to-r from-transparent via-white/40 to-transparent -translate-x-[200%] group-hover:animate-shine pointer-events-none"></div>

                                        <div className="flex justify-between items-start mb-4 relative z-10">
                                            <div className="p-3 bg-white shadow-sm rounded-xl text-slate-600 group-hover:scale-110 transition-transform duration-300">
                                                <span className="font-bold text-lg">{stat.icon}</span>
                                            </div>
                                            <span className={`text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1 ${stat.change === 'Live' ? 'bg-green-100 text-green-700' : stat.trend === 'up' ? 'bg-green-50 text-green-600' : stat.trend === 'down' ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                                                {stat.change === 'Live' && (
                                                    <span className="relative flex h-2 w-2 mr-1">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                                    </span>
                                                )}
                                                {stat.change}
                                            </span>
                                        </div>
                                        <div className="relative z-10">
                                            <h3 className="text-3xl font-bold text-slate-800 mb-1 group-hover:text-violet-900 transition-colors">{stat.value}</h3>
                                            <p className="text-sm text-slate-500 font-medium">{stat.title}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Recent Activity Glass Panel */}
                            <div className="grid md:grid-cols-3 gap-8">
                                <div className="md:col-span-2 bg-white/80 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl p-8">
                                    <h3 className="font-bold text-lg text-slate-800 mb-6">الأداء المالي (أخر 7 أيام)</h3>
                                    <div className="h-64 flex items-end justify-between gap-4 px-4 pb-4 border-b border-slate-100">
                                        {[40, 65, 45, 80, 55, 90, 75].map((h, i) => (
                                            <div key={i} className="w-full bg-violet-100 rounded-t-xl relative group h-full flex items-end">
                                                <div
                                                    style={{ height: `${h}%` }}
                                                    className="w-full bg-linear-to-t from-violet-500 to-indigo-500 rounded-t-xl transition-all duration-700 hover:opacity-80 relative"
                                                >
                                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {h * 100} LYD
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between text-xs text-slate-400 mt-4 px-2">
                                        <span>السبت</span><span>الأحد</span><span>الاثنين</span><span>الثلاثاء</span><span>الأربعاء</span><span>الخميس</span><span>الجمعة</span>
                                    </div>
                                </div>

                                <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl p-8">
                                    <h3 className="font-bold text-lg text-slate-800 mb-6">إجراءات سريعة</h3>
                                    <div className="space-y-4">
                                        <button onClick={() => setIsCreateModalOpen(true)} className="w-full py-4 bg-slate-50 hover:bg-white border border-slate-200 hover:border-violet-200 rounded-xl text-slate-600 hover:text-violet-700 font-bold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2 group">
                                            <span className="w-8 h-8 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center group-hover:bg-violet-600 group-hover:text-white transition-colors">+</span>
                                            إنشاء قمع جديد
                                        </button>
                                        <button className="w-full py-4 bg-slate-50 hover:bg-white border border-slate-200 hover:border-blue-200 rounded-xl text-slate-600 hover:text-blue-700 font-bold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2 group">
                                            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">@</span>
                                            حملة بريد إلكتروني
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeMenu === 'قمع المبيعات' && (
                        <FunnelDashboard
                            onExit={() => setActiveMenu('لوحة التحكم')}
                            onCreateFunnel={() => setIsCreateModalOpen(true)}
                            onNavigateToFunnel={(f) => onNavigateToManage?.(f)}
                        />
                    )}

                    {activeMenu === 'قمع الترقيات' && <UpsellDashboard />}

                    {activeMenu === 'الإعدادات' && (
                        <div className="p-6 md:p-10 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
                            <SettingsSection
                                userAvatar={userAvatar}
                                userEmail={userEmail}
                                onUpdateAvatar={setUserAvatar}
                            />
                        </div>
                    )}
                </main>
            </div>

            <CreateFunnelModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={(funnel) => {
                    if (onNavigateToEditor) onNavigateToEditor(funnel);
                    setIsCreateModalOpen(false);
                    setRefreshTrigger(prev => prev + 1);
                }}
                userSubdomain={subdomain}
            />

            <div className="fixed bottom-4 left-4 z-50">
                <HintToggle />
            </div>

            <OnboardingTour onNavigate={(page) => setActiveMenu(page)} />
        </div>
    );
};

const HintToggle = () => {
    const { showHints, toggleHints } = useHints();
    return (
        <button
            onClick={toggleHints}
            className={`p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-lg bg-white dark:bg-gray-800 border border-gray-100 ${showHints ? 'text-yellow-500' : 'text-gray-400'}`}
            title="عرض تلميحات المساعدة"
        >
            <Lightbulb size={20} fill={showHints ? "currentColor" : "none"} />
        </button>
    );
};
