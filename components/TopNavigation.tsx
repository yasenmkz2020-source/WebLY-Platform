"use client";
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, ChevronDown, Mail, CreditCard, Settings, HelpCircle, LogOut, Crown, Globe, ShieldCheck } from 'lucide-react';
import { createBrowserClient } from '@supabase/ssr';

// Define menu structure
// Define menu structure inside component to avoid mutation
// const menuItems = ... (Moved inside)

const ADMINS = ['yasinzlitni@gmail.com', 'admin@webly.ly', 'plan_business@webly.com'];

export const TopNavigation = () => {
    const pathname = usePathname();
    const router = useRouter();
    const [userEmail, setUserEmail] = React.useState('');

    React.useEffect(() => {
        const supabase = createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) setUserEmail(user.email || '');
        };
        getUser();
    }, []);

    const menuItems = [
        {
            label: 'لوحة التحكم',
            href: '/dashboard',
            subItems: [
                { label: 'الرئيسية', href: '/dashboard' },
                { label: 'لوحة المسوقين', href: '/affiliates' },
            ]
        },
        {
            label: 'المواقع',
            href: '/funnels',
            subItems: [
                { label: 'المواقع الإلكترونية', href: '/dashboard/sites', icon: Globe },
                { label: 'الأقماع', href: '/funnels' },
                { label: 'الإعدادات', href: '/settings' },
            ]
        },
        {
            label: 'العملاء',
            href: '/contacts',
            subItems: [
                { label: 'جهات الاتصال', href: '/contacts' },
                { label: 'الوسوم', href: '/contacts' },
            ]
        },
        {
            label: 'المبيعات',
            href: '/sales',
            subItems: [
                { label: 'المعاملات', href: '/sales' },
                { label: 'الاشتراكات', href: '/sales' },
            ]
        },
    ];

    const handleLogout = () => {
        // In a real app, clear tokens/session here
        // localStorage.removeItem('session'); 
        router.push('/');
    };

    return (
        <nav className="fixed top-0 left-0 right-0 h-20 bg-white border-b border-slate-200 z-50 shadow-lg shadow-slate-200 overflow-visible">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
                <div className="flex items-center justify-between h-full">

                    {/* Right Side (First Child in RTL): User & Actions */}
                    <div className="flex items-center gap-4 pr-4">
                        {/* Upgrade Button - Visible on Desktop */}
                        <Link href="/upgrade" className="hidden md:flex items-center gap-2 bg-linear-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all">
                            <Crown size={16} fill="currentColor" className="text-white/90" />
                            ترقية الخطة
                        </Link>

                        {/* Notifications Dropdown */}
                        <div className="relative group h-full flex items-center">
                            <button className="text-slate-500 hover:text-indigo-600 transition-colors relative w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-50 group-hover:bg-slate-100">
                                <Bell size={20} />
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                            </button>

                            {/* Dropdown */}
                            <div className="absolute top-[calc(100%-5px)] right-0 mt-2 w-80 pt-4 hidden group-hover:block z-9999 origin-top-right">
                                <div className="bg-white rounded-xl shadow-xl ring-1 ring-slate-900/5 overflow-hidden border border-slate-100">
                                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                        <h3 className="font-bold text-slate-800">الإشعارات</h3>
                                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">2 جديد</span>
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto">
                                        <div className="p-4 hover:bg-slate-50 border-b border-slate-50 transition-colors cursor-pointer flex gap-3 text-right">
                                            <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                                                <CreditCard size={14} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-700">تم استلام دفعة جديدة: 45 د.ل</p>
                                                <p className="text-xs text-slate-400 mt-1">منذ لحظات</p>
                                            </div>
                                        </div>
                                        <div className="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 text-right">
                                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                                                <Mail size={14} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-700">مشترك جديد في القائمة البريدية</p>
                                                <p className="text-xs text-slate-400 mt-1">منذ ساعتين</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 text-center border-t border-slate-100">
                                        <button className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors">عرض الكل</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* User Profile Dropdown */}
                        <div className="relative group h-full flex items-center">
                            <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 font-bold border-2 border-white shadow-sm flex items-center justify-center text-xs cursor-pointer hover:ring-2 hover:ring-indigo-200 transition-all">
                                YA
                            </div>

                            {/* Dropdown */}
                            <div className="absolute top-[calc(100%-5px)] right-0 mt-2 w-64 pt-4 hidden group-hover:block z-9999 origin-top-right">
                                <div className="bg-white rounded-xl shadow-xl ring-1 ring-slate-900/5 overflow-hidden border border-slate-100 text-right">
                                    <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                                        <p className="font-bold text-slate-800">ياسين محمد</p>
                                        <p className="text-xs text-slate-500 font-medium font-sans">plan_business@webly.com</p>
                                    </div>
                                    <div className="p-2 space-y-1">
                                        <Link href="/settings" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg transition-colors">
                                            <Settings size={16} />
                                            إعدادات الحساب
                                        </Link>
                                        <Link href="/support" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg transition-colors">
                                            <HelpCircle size={16} />
                                            المساعدة ودليل الاستخدام
                                        </Link>
                                        <div className="h-px bg-slate-100 my-1 md:hidden"></div>
                                        <Link href="/upgrade" className="flex md:hidden items-center gap-3 px-3 py-2 text-sm font-bold text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                                            <Crown size={16} />
                                            ترقية الخطة
                                        </Link>
                                    </div>
                                    <div className="h-px bg-slate-100 my-0"></div>
                                    <div className="p-2">
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                            <LogOut size={16} />
                                            تسجيل الخروج
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Center: Main Navigation */}
                    <div className="hidden md:flex items-center justify-center flex-1 mx-8 h-full">
                        <div className="flex items-center gap-8 h-full">
                            {menuItems.map((item) => {
                                // Active State Logic:
                                const isActive = item.href === '/dashboard'
                                    ? pathname === '/dashboard' || item.subItems.some(sub => pathname.startsWith(sub.href))
                                    : pathname.startsWith(item.href) || item.subItems.some(sub => pathname.startsWith(sub.href));

                                return (
                                    <div key={item.label} className="relative group h-full flex items-center">
                                        <button className={`flex items-center gap-1.5 px-3 py-2 text-base rounded-lg transition-all ${isActive
                                            ? 'text-indigo-600 font-bold bg-indigo-50'
                                            : 'text-gray-700 font-medium hover:text-indigo-600 hover:bg-gray-50'
                                            }`}>
                                            {item.label}
                                            <ChevronDown size={16} className={`mt-1 opacity-60 transition-transform duration-200 group-hover:rotate-180 ${isActive ? 'text-indigo-600' : ''}`} />
                                        </button>

                                        {/* Dropdown Menu */}
                                        <div className="absolute top-[calc(100%-5px)] right-0 w-56 pt-2 hidden group-hover:block z-9999">
                                            <div className="bg-white rounded-xl shadow-xl ring-1 ring-slate-900/5 overflow-hidden p-1">
                                                {item.subItems.map((sub: any) => {
                                                    const isSubActive = sub.href === '/dashboard'
                                                        ? pathname === '/dashboard'
                                                        : pathname.startsWith(sub.href);

                                                    return (
                                                        <Link
                                                            key={sub.href}
                                                            href={sub.href}
                                                            className={`flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg transition-colors text-right ${isSubActive
                                                                ? 'bg-indigo-50 text-indigo-600'
                                                                : 'text-gray-700 hover:bg-gray-50 hover:text-indigo-600'
                                                                }`}
                                                        >
                                                            {sub.icon && <sub.icon size={18} strokeWidth={2} />}
                                                            {sub.label}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Admin Panel Link */}
                            {ADMINS.includes(userEmail) && (
                                <Link
                                    href="/admin"
                                    className="flex items-center gap-2 px-3 py-2 text-base rounded-lg transition-all text-red-600 font-bold hover:bg-red-50"
                                >
                                    <ShieldCheck size={18} />
                                    الإدارة
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Left Side (Last Child in RTL): Brand Logo */}
                    <div className="shrink-0 flex items-center pl-6">
                        <Link href="/dashboard" className='flex items-center'>
                            <Image src='/logo.png' alt='Webly' width={180} height={56} priority className="h-10 md:h-14 w-auto object-contain" />
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default TopNavigation;
