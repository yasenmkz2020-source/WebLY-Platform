"use client";
import React from 'react';
import { Search, Plus } from 'lucide-react';

interface HeaderProps {
    onAddFunnel: () => void;
    toggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onAddFunnel }) => {
    return (
        <header className="h-24 pt-8 md:pt-0 md:h-16 bg-white/80 backdrop-blur-md border-b border-white/20 flex items-center justify-between px-4 md:px-8 sticky top-0 z-40 shadow-sm transition-all">

            {/* Search */}
            <div className="relative w-96">
                <input
                    type="text"
                    placeholder="بحث..."
                    className="w-full pl-4 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-purple-500/20 focus:outline-none text-right"
                />
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
                {/* Avatar Placeholder */}
                <div className="w-8 h-8 rounded-full bg-slate-200 cursor-pointer"></div>

                {/* Create Funnel Button */}
                <button
                    onClick={onAddFunnel}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-md text-sm font-bold shadow-sm transition-all flex items-center gap-2"
                >
                    <Plus size={18} />
                    <span>إنشاء قمع جديد</span>
                </button>
            </div>
        </header>
    );
};

export default Header;
