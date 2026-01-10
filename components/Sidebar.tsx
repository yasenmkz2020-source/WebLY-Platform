"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { LayoutGrid, Layers, GitBranch, Zap, ShoppingBag, DollarSign, Users, Settings, LogOut, ChevronRight, Globe, Sparkles, ShieldCheck, LayoutTemplate } from 'lucide-react';
import { createBrowserClient } from '@supabase/ssr';

const navItems = [
    { icon: LayoutGrid, label: 'لوحة التحكم', href: '/dashboard' },
    { icon: Globe, label: 'المواقع الإلكترونية', href: '/dashboard/sites' },
    { icon: Layers, label: 'قمع المبيعات', href: '/funnels' },
    { icon: Zap, label: 'التشغيل الآلي', href: '/automation' },
    { icon: GitBranch, label: 'قمع الترقيات', href: '/upsells' },
    { icon: ShoppingBag, label: 'السوق', href: '/market' },
    { icon: DollarSign, label: 'المبيعات', href: '/sales' },
    { icon: Users, label: 'العملاء', href: '/contacts' },
    { icon: Users, label: 'المسوقين', href: '/affiliates' },
];

interface SidebarProps {
    activeMenu?: string;
    setActiveMenu?: (menu: string) => void;
    sidebarHidden?: boolean;
    userAvatar?: string;
    userEmail?: string;
    subscription_tier?: string;
    onLogout?: () => void;
    onToggleSidebar?: () => void;
    onShowFunnelHub?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    activeMenu,
    setActiveMenu,
    sidebarHidden = false,
    userAvatar,
    userEmail = 'yasin@example.com',
    subscription_tier,
    onLogout,
    onToggleSidebar,
    onShowFunnelHub,
}) => {
    const pathname = usePathname();
    const [tier, setTier] = useState<string>(subscription_tier || 'free');
    const [currentEmail, setCurrentEmail] = useState<string>(userEmail || '');

    // Sync prop to state
    useEffect(() => {
        if (subscription_tier) setTier(subscription_tier);
        if (userEmail) setCurrentEmail(userEmail);
    }, [subscription_tier, userEmail]);

    // Fetch subscription tier and email if not provided
    useEffect(() => {
        if (!subscription_tier || !userEmail) {
            const fetchProfile = async () => {
                const supabase = createBrowserClient(
                    process.env.NEXT_PUBLIC_SUPABASE_URL!,
                    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
                );

                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    if (!userEmail) setCurrentEmail(user.email || '');

                    if (!subscription_tier) {
                        const { data } = await supabase.from('profiles').select('subscription_tier').eq('id', user.id).single();
                        if (data) setTier(data.subscription_tier);
                    }
                }
            };
            fetchProfile();
        }
    }, [subscription_tier, userEmail]);

    const admins = ['yasinzlitni@gmail.com', 'admin@webly.ly', 'plan_business@webly.com'];
    const isAdmin = userEmail === "yasinzlitni@gmail.com" || admins.includes(currentEmail);

    return (
        <>
            <aside className={`${sidebarHidden ? 'w-[80px]' : 'w-72'} hidden lg:flex backdrop-blur-md bg-white/80 border-l border-slate-100/50 flex-col h-screen sticky top-0 text-slate-600 z-50 transition-all duration-500`}>

                {/* User Profile Avatar */}
                <div className={`p-6 border-b border-slate-100/50 flex justify-center items-center`}>
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                        {userAvatar || 'YA'}
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 p-3 space-y-2 overflow-y-auto custom-scrollbar">

                    {/* Upgrade Badge - HIDE for VIP+ Users */}
                    {!sidebarHidden && tier !== 'vip_plus' && (
                        <Link href="/upgrade" className="mb-4 flex items-center gap-3 p-3 bg-linear-to-r from-indigo-600 to-purple-600 rounded-xl text-white shadow-lg shadow-indigo-200 transform transition hover:scale-105">
                            <div className="p-1.5 bg-white/20 rounded-lg">
                                <Sparkles size={18} className="text-yellow-300" />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs font-medium text-indigo-100">الخطة الحالية: {tier === 'vip' ? 'VIP' : 'مستقل'}</p>
                                <p className="text-sm font-bold">ترقية الحساب 🚀</p>
                            </div>
                        </Link>
                    )}

                    {/* Dynamic Nav Items */}
                    {[...navItems, ...(isAdmin ? [{ icon: LayoutTemplate, label: 'Templates (Admin)', href: '/templates' }] : [])].map((item) => {
                        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`group flex items-center justify-between px-3 py-3.5 rounded-xl transition-all duration-300 hover:-translate-y-0.5 ${isActive
                                    ? 'bg-purple-50 text-purple-600 border-l-4 border-purple-600'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                                    } ${sidebarHidden ? 'justify-center' : ''}`}
                                title={sidebarHidden ? item.label : ''}
                            >
                                <div className="flex items-center gap-3">
                                    <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-105 group-hover:-translate-x-0.5'}`} />
                                    {!sidebarHidden && <span className="text-sm font-medium z-10">{item.label}</span>}
                                </div>
                            </Link>
                        );
                    })}

                    {/* Admin Link - Rendered at bottom of list */}
                    {isAdmin && !sidebarHidden && (
                        <Link
                            href="/admin"
                            className="group flex items-center justify-between px-3 py-3.5 rounded-xl transition-all duration-300 hover:-translate-y-0.5 mt-4 text-red-600 hover:bg-red-50 hover:text-red-700 border border-transparent hover:border-red-100"
                        >
                            <div className="flex items-center gap-3">
                                <ShieldCheck size={22} strokeWidth={2} />
                                <span className="text-sm font-bold">لوحة الإدارة</span>
                            </div>
                        </Link>
                    )}
                </nav>

                {/* Bottom Actions */}
                <div className="p-3 border-t border-slate-100/50 space-y-1">
                    <button
                        onClick={onToggleSidebar}
                        className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-slate-50 text-slate-500 transition-all ${sidebarHidden ? 'justify-center' : ''}`}
                    >
                        {sidebarHidden ? <ChevronRight size={22} strokeWidth={1.5} className="rotate-180" /> : <ChevronRight size={22} strokeWidth={1.5} />}
                        {!sidebarHidden && <span>تصغير القائمة</span>}
                    </button>

                    <Link href="/settings" className={`flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-slate-50 text-slate-500 transition-all ${sidebarHidden ? 'justify-center' : ''}`}>
                        <Settings size={22} strokeWidth={1.5} />
                        {!sidebarHidden && <span>الإعدادات</span>}
                    </Link>

                    <button
                        onClick={onLogout}
                        className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-red-50 text-red-500 transition-all ${sidebarHidden ? 'justify-center' : ''}`}
                    >
                        <LogOut size={22} strokeWidth={1.5} />
                        {!sidebarHidden && <span>تسجيل خروج</span>}
                    </button>
                </div>

                {/* DEBUG SECTION - DELETE LATER */}
                <div className="mt-auto p-4 bg-red-100 border-t-2 border-red-500 text-red-900 text-xs font-mono break-all z-50" dir="ltr">
                    <strong>🔍 DEBUG:</strong><br />
                    Detected: "{currentEmail || 'EMPTY'}"<br />
                    Is Admin?: {isAdmin ? 'YES' : 'NO'}<br />
                    List: {JSON.stringify(admins)}
                </div>
            </aside>

            {/* Mobile Bottom Navigation */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 px-4 py-2 flex justify-around items-center text-xs font-bold text-slate-500 pb-safe">
                <Link href="/dashboard" className={`flex flex-col items-center gap-1 p-2 rounded-lg relative ${pathname === '/dashboard' ? 'text-purple-700 bg-purple-100' : ''}`}>
                    {pathname === '/dashboard' && <span className="absolute top-1 w-1.5 h-1.5 bg-purple-600 rounded-full"></span>}
                    <LayoutGrid size={20} />
                    <span>الرئيسية</span>
                </Link>
                <Link href="/funnels" className={`flex flex-col items-center gap-1 p-2 rounded-lg relative ${pathname.startsWith('/funnels') ? 'text-purple-700 bg-purple-100' : ''}`}>
                    {pathname.startsWith('/funnels') && <span className="absolute top-1 w-1.5 h-1.5 bg-purple-600 rounded-full"></span>}
                    <Layers size={20} />
                    <span>الأقماع</span>
                </Link>
                <Link href="/automation" className={`flex flex-col items-center gap-1 p-2 rounded-lg relative ${pathname.startsWith('/automation') ? 'text-purple-700 bg-purple-100' : ''}`}>
                    {pathname.startsWith('/automation') && <span className="absolute top-1 w-1.5 h-1.5 bg-purple-600 rounded-full"></span>}
                    <Zap size={20} />
                    <span>الآلي</span>
                </Link>
                <Link href="/settings" className={`flex flex-col items-center gap-1 p-2 rounded-lg relative ${pathname.startsWith('/settings') ? 'text-purple-700 bg-purple-100' : ''}`}>
                    {pathname.startsWith('/settings') && <span className="absolute top-1 w-1.5 h-1.5 bg-purple-600 rounded-full"></span>}
                    <Settings size={20} />
                    <span>إعدادات</span>
                </Link>
            </div>
        </>
    );
};

export default Sidebar;
