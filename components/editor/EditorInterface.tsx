"use client";
import React from 'react';
import Link from 'next/link';
import { ArrowRight, Save, Rocket, Box, Monitor, Smartphone, Tablet } from 'lucide-react';
import Sidebar from './Sidebar';

interface Site {
    id: string;
    name: string;
    subdomain: string;
    user_id: string;
    // Add other fields if necessary
}

interface EditorInterfaceProps {
    site: Site;
}



export default function EditorInterface({ site }: EditorInterfaceProps) {
    return (
        <div className="flex h-screen bg-slate-100 overflow-hidden font-sans" dir="rtl">

            {/* Sidebar (Tools) - Right side in RTL */}
            <Sidebar />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">

                {/* Top Bar */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10">

                    {/* Right: Back & Title */}
                    <div className="flex items-center gap-4">
                        <Link
                            href="/dashboard/sites"
                            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all transform hover:rotate-180 duration-500"
                            title="العودة لمواقعي"
                        >
                            <ArrowRight size={20} />
                        </Link>
                        <div className="h-8 w-px bg-slate-200"></div>
                        <div>
                            <h1 className="font-bold text-slate-800 text-lg leading-tight">{site.name}</h1>
                            <div className="flex items-center gap-1 text-xs text-slate-500 font-mono" dir="ltr">
                                <span className="text-violet-500">https://</span>
                                {site.subdomain}.webly.ly
                            </div>
                        </div>
                    </div>

                    {/* Center: Device Parsing (Visual) */}
                    <div className="hidden lg:flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                        <button className="p-2 rounded-md bg-white shadow-sm text-violet-600">
                            <Monitor size={18} />
                        </button>
                        <button className="p-2 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 transition-colors">
                            <Tablet size={18} />
                        </button>
                        <button className="p-2 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 transition-colors">
                            <Smartphone size={18} />
                        </button>
                    </div>

                    {/* Left: Actions */}
                    <div className="flex items-center gap-3">
                        <button className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all flex items-center gap-2">
                            <Save size={18} />
                            <span>حفظ المسودة</span>
                        </button>
                        <button className="px-5 py-2.5 text-sm font-bold text-white bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl shadow-lg shadow-violet-200 hover:shadow-violet-300 transition-all transform hover:-translate-y-0.5 flex items-center gap-2">
                            <Rocket size={18} />
                            <span>نشر الموقع</span>
                        </button>
                    </div>
                </header>

                {/* Canvas Area */}
                <main className="flex-1 overflow-auto bg-slate-100/50 p-8 flex justify-center relative">
                    {/* Dot Pattern Background */}
                    <div className="absolute inset-0 opacity-[0.4]" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                    {/* The Page Frame */}
                    <div className="relative w-full max-w-[1024px] h-full bg-white shadow-2xl shadow-slate-300/50 rounded-lg overflow-hidden border border-slate-200 flex flex-col transition-all duration-300">

                        {/* Browser Bar (Visual) */}
                        <div className="h-8 bg-slate-50 border-b border-slate-100 flex items-center px-4 gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                            </div>
                        </div>

                        {/* Content Placeholder */}
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 m-4 rounded-lg bg-slate-50/30">
                            <Box size={48} className="mb-4 opacity-50" />
                            <p className="text-lg font-medium">اسحب العناصر هنا للبدء</p>
                            <p className="text-sm">Drop components here</p>
                        </div>

                    </div>
                </main>

            </div>
        </div>
    );
}
