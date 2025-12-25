'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, CheckCircle, XCircle, Search, Filter, Bell, DollarSign, MapPin, Copy, Calendar, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import StorageMonitor from '@/components/admin/StorageMonitor';
import RequestsTable from '@/components/admin/RequestsTable';
import RevenueStats from '@/components/admin/RevenueStats';
import UserInspector from '@/components/admin/UserInspector';
import ExportButton from '@/components/admin/ExportButton';
import SystemStatus from '@/components/admin/SystemStatus';



// Types
type UserProfile = {
    id: string;
    full_name: string;
    email: string;
    subscription_tier: string;
    created_at: string;
};

export default function AdminDashboard() {
    const [isLoading, setIsLoading] = useState(true);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
    const supabase = createClient();
    const router = useRouter();

    const ADMIN_EMAILS = ['yasinzlitni@gmail.com', 'admin@webly.ly'];

    useEffect(() => {
        const checkAccess = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user || user.email && !ADMIN_EMAILS.includes(user.email)) {
                toast.error('غير مصرح لك بالدخول إلى هذه الصفحة');
                router.replace('/dashboard');
                return;
            }
            fetchData();
        };

        checkAccess();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);

        // 1. Fetch Users (Existing Logic)
        const { data: usersData } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (usersData) setUsers(usersData);
        setIsLoading(false);
    };

    // Filter Users
    const filteredUsers = users.filter(user =>
        (user.full_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );



    return (
        <div className="min-h-screen bg-slate-50 font-[IBM Plex Sans Arabic] p-8" dir="rtl">

            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-black text-slate-900 flex items-center gap-2">
                            <ShieldCheck className="text-indigo-600" size={32} />
                            لوحة الإدارة العليا
                        </h1>
                        <button
                            onClick={() => {
                                setIsLoading(true);
                                fetchData();
                                router.refresh();
                                toast.success('تم تحديث البيانات');
                            }}
                            className="bg-white p-2 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition"
                            title="تحديث البيانات"
                        >
                            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
                        </button>
                    </div>
                    <p className="text-slate-500 mt-1">إدارة المستخدمين، الاشتراكات، وطلبات الدفع.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/dashboard" className="text-slate-600 hover:text-indigo-600 font-bold text-sm bg-white border border-slate-200 px-4 py-2 rounded-lg transition-colors">
                        العودة للوحة التحكم
                    </Link>
                </div>
            </div>

            <div className="max-w-7xl mx-auto mb-8">
                <SystemStatus />
            </div>

            {/* Revenue Stats & Export (Top Row) */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-black text-slate-800">الأداء المالي ونقاط البيع</h2>
                    <ExportButton />
                </div>
                <RevenueStats />
            </div>

            {/* Stats Cards (Bottom Row) */}
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-slate-500 text-sm font-bold mb-2">إجمالي المستخدمين</p>
                    <p className="text-4xl font-black text-indigo-900">{users.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-slate-500 text-sm font-bold mb-2">اشتراكات نشطة</p>
                    <p className="text-4xl font-black text-emerald-600">
                        {users.filter(u => u.subscription_tier !== 'free').length}
                    </p>
                </div>

                {/* Storage Monitor */}
                <StorageMonitor />
            </div>

            {/* --- INCOMING REQUESTS TABLE (NEW SECTION) --- */}
            <div className="max-w-7xl mx-auto mb-12">
                <h2 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
                    <DollarSign className="text-emerald-600" /> طلبات الترقية الواردة
                </h2>
                <RequestsTable />
            </div>

            {/* --- EXISTING USER LIST (BELOW) --- */}
            <div className="max-w-7xl mx-auto mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">قائمة المستخدمين</h2>
                <div className="relative w-64">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="بحث عن مستخدم..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg py-2 pr-9 pl-4 focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                    />
                </div>
            </div>

            <div className="max-w-7xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden cursor-default">
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                            <tr>
                                <th className="px-6 py-4 font-bold">المستخدم</th>
                                <th className="px-6 py-4 font-bold">الباقة الحالية</th>
                                <th className="px-6 py-4 font-bold">تاريخ الانضمام</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="p-8 text-center text-slate-400">لا يوجد مستخدمين بهذا الاسم</td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        onClick={() => setSelectedUser(user)}
                                        className="hover:bg-slate-50 transition-colors cursor-pointer group"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-slate-900">{user.full_name || 'No Name'}</div>
                                            <div className="text-xs text-slate-400 font-mono">{user.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.subscription_tier === 'vip' ? 'bg-indigo-100 text-indigo-700' :
                                                user.subscription_tier === 'business' ? 'bg-purple-100 text-purple-700' :
                                                    'bg-slate-100 text-slate-600'
                                                }`}>
                                                {user.subscription_tier || 'free'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm" dir="ltr">
                                            {new Date(user.created_at).toLocaleDateString('en-GB')}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* User Inspector Modal */}
            {selectedUser && (
                <UserInspector user={selectedUser} onClose={() => setSelectedUser(null)} />
            )}
        </div>
    );
}
