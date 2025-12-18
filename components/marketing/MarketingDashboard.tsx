
import React, { useState } from 'react';
import { ContactsManager } from './ContactsManager';
import { TagsManager } from './TagsManager';
import {
    Users, Tag, Mail, Zap, Settings, BarChart2, Megaphone
} from 'lucide-react';
import { motion } from 'framer-motion';

interface MarketingDashboardProps {
    onBack: () => void;
}

export const MarketingDashboard: React.FC<MarketingDashboardProps> = ({ onBack }) => {
    const [activeTab, setActiveTab] = useState<'CONTACTS' | 'TAGS' | 'CAMPAIGNS' | 'AUTOMATIONS' | 'SETTINGS'>('CONTACTS');

    const MENU_ITEMS = [
        { id: 'CONTACTS', label: 'جهات الاتصال', icon: Users, component: <ContactsManager /> },
        { id: 'TAGS', label: 'الوسوم (Tags)', icon: Tag, component: <TagsManager /> },
        { id: 'CAMPAIGNS', label: 'حملات البريد', icon: Mail, component: <div className="p-12 text-center text-gray-400 font-bold">قريباً في المرحلة الثانية</div> },
        { id: 'AUTOMATIONS', label: 'الأتمتة', icon: Zap, component: <div className="p-12 text-center text-gray-400 font-bold">قريباً في المرحلة الثالثة</div> },
        { id: 'SETTINGS', label: 'الإعدادات', icon: Settings, component: <div className="p-12 text-center text-gray-400 font-bold">إعدادات التسويق</div> },
    ];

    const activeItem = MENU_ITEMS.find(item => item.id === activeTab);

    return (
        <div className="flex h-screen bg-[#F7F8FC] overflow-hidden font-[Cairo]" dir="rtl">
            {/* --- MARKETING SIDEBAR --- */}
            <aside className="w-[260px] bg-white border-l border-gray-200 flex flex-col z-20 shadow-xl">
                {/* Header */}
                <div className="h-20 flex items-center gap-3 px-6 border-b border-gray-100 bg-gradient-to-br from-violet-600 to-fuchsia-700 text-white">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                        <Megaphone size={18} />
                    </div>
                    <span className="font-bold text-lg">التسويق</span>
                </div>

                {/* Nav */}
                <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
                    {MENU_ITEMS.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative group
                                ${activeTab === item.id
                                    ? 'bg-violet-50 text-violet-700 font-bold shadow-sm'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 font-medium'
                                }
                            `}
                        >
                            <item.icon size={20} className={activeTab === item.id ? 'text-violet-600' : 'text-gray-400 group-hover:text-gray-600'} />
                            <span>{item.label}</span>
                            {activeTab === item.id && (
                                <motion.div layoutId="activeMarker" className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-violet-600 rounded-l-full" />
                            )}
                        </button>
                    ))}
                </div>

                {/* Footer Back */}
                <div className="p-4 border-t border-gray-100">
                    <button
                        onClick={onBack}
                        className="w-full py-2.5 rounded-xl border-2 border-transparent hover:border-gray-200 text-gray-500 hover:text-gray-900 font-bold text-sm transition-all"
                    >
                        العودة للرئيسية
                    </button>
                </div>
            </aside>

            {/* --- MAIN CONTENT AREA --- */}
            <main className="flex-1 overflow-hidden relative flex flex-col">
                {activeItem?.component}
            </main>
        </div>
    );
};
