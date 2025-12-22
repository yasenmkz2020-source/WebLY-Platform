"use client";
import React from 'react';
import { Search, Plus } from 'lucide-react';
import Image from 'next/image';

interface HeaderProps {
    toggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = () => {
    return (
        <header className="h-24 pt-8 md:pt-0 md:h-16 bg-white/80 backdrop-blur-md border-b border-white/20 flex items-center justify-center px-4 md:px-8 sticky top-0 z-40 shadow-sm transition-all">

            {/* Brand Logo - Left */}
            <div className="absolute left-4 md:left-8 flex items-center">
                <Image src='/logo.png' alt='Webly' width={90} height={30} priority />
            </div>

            {/* Search - Centered */}
            <div className="relative w-96">
                <input
                    type="text"
                    placeholder="بحث..."
                    className="w-full pl-4 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-purple-500/20 focus:outline-none text-right"
                />
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            </div>

            {/* Right Actions - Right */}
            <div className="absolute right-4 md:right-8 flex items-center gap-4">
                {/* Avatar Placeholder */}
                <div className="w-8 h-8 rounded-full bg-slate-200 cursor-pointer hover:ring-2 hover:ring-brand-200 transition-all"></div>
            </div>
        </header>
    );
};

export default Header;
