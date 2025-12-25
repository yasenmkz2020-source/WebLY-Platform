"use client";
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, CheckCircle, XCircle, Search, Filter, Bell, DollarSign, MapPin, Copy, Calendar, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

// Types
type UserProfile = {
    id: string;
    full_name: string;
    email: string;
    subscription_tier: string;
    created_at: string;
};

type UpgradeRequest = {
    id: string;
    user_id: string;
    plan_id: string;
    target_plan?: string; // Fallback if DB uses this name
    payment_method: 'cash' | 'bank';
    phone: string;
    address: string;
    amount_due: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    created_at: string;
    profiles: {
        full_name: string;
        email: string;
    };
};

export default function AdminDashboard() {
    const [isLoading, setIsLoading] = useState(true);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [requests, setRequests] = useState<UpgradeRequest[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const supabase = createClient();
    const router = useRouter();

    // Access Check (Simple Client-Side)
    const currentUserEmail = 'yasinzlitni@gmail.com';

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        // 1. Fetch Users
        const { data: usersData, error: usersError } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (usersData) setUsers(usersData);

        // 2. Fetch Pending Requests
        // 2. Fetch Pending Requests (Split Query for Robustness)
        const { data: rawRequests, error: reqError } = await supabase
            .from('upgrade_requests')
            .select('*')
            .eq('status', 'PENDING')
            .order('created_at', { ascending: false });

        if (rawRequests && rawRequests.length > 0) {
            // Get user IDs
            const userIds = rawRequests.map(r => r.user_id);

            // Fetch Profiles
            const { data: profiles, error: profError } = await supabase
                .from('profiles')
                .select('id, full_name, email, subscription_tier')
                .in('id', userIds);

            // Combine
            const requestsWithProfiles = rawRequests.map(req => {
                const profile = profiles?.find(p => p.id === req.user_id);
                return {
                    ...req,
                    plan_id: req.plan_id || req.target_plan, // Handle column mismatch
                    profiles: profile || { full_name: 'Unknown', email: 'No Email', subscription_tier: 'free' }
                };
            });

            setRequests(requestsWithProfiles as any);
        } else {
            setRequests([]);
        }

        setIsLoading(false);
    };

    const handleApprove = async (request: UpgradeRequest) => {
        const toastId = toast.loading('جاري تفعيل الحساب...');

        try {
            // 1. Update Request Status
            const { error: reqError } = await supabase
                .from('upgrade_requests')
                .update({ status: 'APPROVED' })
                .eq('id', request.id);

            if (reqError) throw reqError;

            // 2. Update User Profile Plan
            const { error: profileError } = await supabase
                .from('profiles')
                .update({ subscription_tier: request.plan_id || request.target_plan }) // Update correct column with fallback
                .eq('id', request.user_id);

            if (profileError) throw profileError;

            toast.success('تم تفعيل الباقة بنجاح', { id: toastId });
            router.refresh();
            fetchData(); // Refresh and remove row
        } catch (error: any) {
            toast.error('فشلت العملية: ' + error.message, { id: toastId });
        }
    };

    const handleReject = async (requestId: string) => {
        if (!confirm('هل أنت متأكد من رفض هذا الطلب؟')) return;

        try {
            const { error } = await supabase
                .from('upgrade_requests')
                .update({ status: 'REJECTED' })
                .eq('id', requestId);

            if (error) throw error;
            toast.success('تم رفض الطلب.');
            router.refresh();
            fetchData();
        } catch (error: any) {
            toast.error(error.message);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('تم نسخ الرقم');
    };

    // Filter Users
    const filteredUsers = users.filter(user =>
        (user.full_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    console.log('Requests Fetched:', requests);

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

            {/* Stats Cards */}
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
                <div className={`p-6 rounded-2xl shadow-sm border border-amber-200 ${requests.length > 0 ? 'bg-amber-50 animate-pulse' : 'bg-white'}`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-amber-800 text-sm font-bold mb-2 flex items-center gap-2">
                                <Bell size={16} /> طلبات قيد الانتظار
                            </p>
                            <p className="text-4xl font-black text-amber-600">{requests.length}</p>
                        </div>
                        {requests.length > 0 && <span className="w-3 h-3 bg-red-500 rounded-full"></span>}
                    </div>
                </div>
            </div>

            {/* --- INCOMING REQUESTS TABLE (NEW SECTION) --- */}
            <div className="max-w-7xl mx-auto mb-12">
                <h2 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
                    <DollarSign className="text-emerald-600" /> طلبات الترقية الواردة
                </h2>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[200px]">
                    {isLoading ? (
                        <div className="p-12 flex justify-center text-slate-400">تحميل الطلبات...</div>
                    ) : requests.length === 0 ? (
                        <div className="p-8 text-center text-slate-400">
                            لا توجد طلبات جديدة حالياً.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-right">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                                    <tr>
                                        <th className="px-6 py-4 font-bold">التاريخ</th>
                                        <th className="px-6 py-4 font-bold">المستخدم</th>
                                        <th className="px-6 py-4 font-bold">الطلب</th>
                                        <th className="px-6 py-4 font-bold">المبلغ</th>
                                        <th className="px-6 py-4 font-bold">الاتصال</th>
                                        <th className="px-6 py-4 font-bold">الموقع</th>
                                        <th className="px-6 py-4 font-bold text-center">الإجراءات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {requests.map((req) => (
                                        <tr key={req.id} className="hover:bg-amber-50/30 transition-colors">
                                            {/* Date */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-slate-600 text-sm font-mono">
                                                    <Calendar size={14} className="text-slate-400" />
                                                    {new Date(req.created_at).toLocaleDateString('en-GB')}
                                                </div>
                                            </td>

                                            {/* User */}
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-900">{req.profiles?.full_name || 'Unknown'}</div>
                                                <div className="text-xs text-slate-400 font-mono">{req.profiles?.email}</div>
                                            </td>

                                            {/* Request Details */}
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1 items-start">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-black bg-indigo-100 text-indigo-700 uppercase">
                                                        {req.plan_id || req.target_plan}
                                                    </span>
                                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${req.payment_method === 'cash' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                                                        {req.payment_method === 'cash' ? 'كاش (مندوب)' : 'Swift'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Amount */}
                                            <td className="px-6 py-4 font-black text-emerald-700 dir-ltr text-lg">
                                                {req.amount_due} د.ل
                                            </td>

                                            {/* Contact (Phone) */}
                                            <td className="px-6 py-4">
                                                <div
                                                    className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 cursor-pointer transition select-all"
                                                    onClick={() => copyToClipboard(req.phone)}
                                                    title="اضغط للنسخ"
                                                >
                                                    <span className="font-mono font-bold text-sm bg-slate-50 px-2 py-1 rounded border border-slate-100">{req.phone}</span>
                                                    <Copy size={12} />
                                                </div>
                                            </td>

                                            {/* Location (Map Tooltip) */}
                                            <td className="px-6 py-4">
                                                {req.address ? (
                                                    <div className="group relative">
                                                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-indigo-100 hover:text-indigo-600 flex items-center justify-center cursor-help transition">
                                                            <MapPin size={16} />
                                                        </div>
                                                        {/* Tooltip */}
                                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-slate-800 text-white text-xs rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 pointer-events-none">
                                                            <p className="font-bold mb-1 border-b border-slate-600 pb-1">تفاصيل العنوان:</p>
                                                            <p>{req.address}</p>
                                                            <div className="w-2 h-2 bg-slate-800 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-300">-</span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => handleApprove(req)}
                                                        className="bg-emerald-100 hover:bg-emerald-600 text-emerald-700 hover:text-white p-2 rounded-lg transition-all shadow-sm flex items-center gap-1 group"
                                                        title="موافقة وتفعيل"
                                                    >
                                                        <CheckCircle size={18} />
                                                        {/* <span className="text-xs font-bold hidden group-hover:inline">تفعيل</span> */}
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(req.id)}
                                                        className="bg-red-50 hover:bg-red-500 text-red-600 hover:text-white p-2 rounded-lg transition-all shadow-sm group"
                                                        title="رفض"
                                                    >
                                                        <XCircle size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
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
                                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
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

        </div>
    );
}
