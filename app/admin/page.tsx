"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle, XCircle, Search, MoreHorizontal, Filter } from 'lucide-react';
import { toast } from 'sonner';

// Mock Data Type
type User = {
    id: string;
    name: string;
    email: string;
    plan: 'Starter' | 'Pro' | 'Free';
    status: 'active' | 'trial' | 'expired';
    joinedDate: string;
};

// Mock Initial Data
const INITIAL_USERS: User[] = [
    { id: '1', name: 'أحمد محمد', email: 'ahmed@shop.ly', plan: 'Free', status: 'trial', joinedDate: '2024-12-20' },
    { id: '2', name: 'سارة علي', email: 'sara@fashion.ly', plan: 'Pro', status: 'active', joinedDate: '2024-11-15' },
    { id: '3', name: 'شركة النور', email: 'info@alnoor.ly', plan: 'Starter', status: 'expired', joinedDate: '2024-12-01' },
    { id: '4', name: 'خالد التاجر', email: 'khaled@store.com', plan: 'Pro', status: 'active', joinedDate: '2024-10-20' },
    { id: '5', name: 'زينب الجمال', email: 'zeinab@beauty.ly', plan: 'Free', status: 'trial', joinedDate: '2024-12-21' },
];

export default function AdminDashboard() {
    // Current User Logic (Mock)
    const currentUserEmail = 'yasinzlitni@gmail.com'; // Change this to test access
    const [users, setUsers] = useState<User[]>(INITIAL_USERS);
    const [searchTerm, setSearchTerm] = useState('');

    // Access Check
    if (currentUserEmail !== 'yasinzlitni@gmail.com') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <h1 className="text-4xl font-black text-slate-900 mb-4">403</h1>
                    <p className="text-slate-500 mb-8">غير مسموح لك بالوصول إلى هذه الصفحة.</p>
                    <Link href="/dashboard" className="text-indigo-600 hover:underline">العودة للوحة التحكم</Link>
                </div>
            </div>
        );
    }

    // Handlers
    const handleActivate = (id: string) => {
        setUsers(users.map(user =>
            user.id === id ? { ...user, status: 'active', plan: 'Pro' } : user // Upgrade to Pro on activation
        ));
        toast.success('تم تفعيل الحساب بنجاح', { description: 'أصبح المستخدم الآن في الخطة الاحترافية.' });
    };

    const handleDeactivate = (id: string) => {
        setUsers(users.map(user =>
            user.id === id ? { ...user, status: 'expired' } : user
        ));
        toast.error('تم إيقاف الحساب', { description: 'انتهت الفترة التجريبية للمستخدم.' });
    };

    // Filter
    const filteredUsers = users.filter(user =>
        user.name.includes(searchTerm) || user.email.includes(searchTerm)
    );

    return (
        <div className="min-h-screen bg-slate-50 font-[IBM Plex Sans Arabic] p-8" dir="rtl">

            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 flex items-center gap-2">
                        <ShieldCheck className="text-indigo-600" size={32} />
                        لوحة الإدارة العليا
                    </h1>
                    <p className="text-slate-500 mt-1">إدارة المستخدمين، الاشتراكات، وتفعيل الحسابات يدوياً.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/dashboard" className="text-slate-600 hover:text-indigo-600 font-bold text-sm bg-white border border-slate-200 px-4 py-2 rounded-lg transition-colors">
                        العودة للوحة التحكم
                    </Link>
                </div>
            </div>

            {/* Stats Cards (Mock) */}
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-slate-500 text-sm font-bold mb-2">إجمالي المستخدمين</p>
                    <p className="text-4xl font-black text-indigo-900">{users.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-slate-500 text-sm font-bold mb-2">اشتراكات نشطة</p>
                    <p className="text-4xl font-black text-emerald-600">{users.filter(u => u.status === 'active').length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-slate-500 text-sm font-bold mb-2">فترات تجريبية</p>
                    <p className="text-4xl font-black text-amber-500">{users.filter(u => u.status === 'trial').length}</p>
                </div>
            </div>

            {/* Controls */}
            <div className="max-w-7xl mx-auto mb-6 flex items-center gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="بحث بالاسم أو البريد..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-3 pr-10 pl-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                    />
                </div>
                <button className="bg-white p-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">
                    <Filter size={20} />
                </button>
            </div>

            {/* Table */}
            <div className="max-w-7xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                            <tr>
                                <th className="px-6 py-4 font-bold">المستخدم</th>
                                <th className="px-6 py-4 font-bold">الخطة</th>
                                <th className="px-6 py-4 font-bold">الحالة</th>
                                <th className="px-6 py-4 font-bold">تاريخ الانضمام</th>
                                <th className="px-6 py-4 font-bold">الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-900">{user.name}</div>
                                        <div className="text-xs text-slate-400 font-mono">{user.email}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${user.plan === 'Pro' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                                                user.plan === 'Starter' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                    'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}>
                                            {user.plan}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {user.status === 'active' && (
                                            <span className="flex items-center gap-1.5 text-emerald-600 text-sm font-bold">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div> نشط
                                            </span>
                                        )}
                                        {user.status === 'trial' && (
                                            <span className="flex items-center gap-1.5 text-amber-600 text-sm font-bold">
                                                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div> تجريبي
                                            </span>
                                        )}
                                        {user.status === 'expired' && (
                                            <span className="flex items-center gap-1.5 text-red-600 text-sm font-bold">
                                                <div className="w-2 h-2 rounded-full bg-red-500"></div> منتهي
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 text-sm">
                                        {user.joinedDate}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {user.status !== 'active' && (
                                                <button
                                                    onClick={() => handleActivate(user.id)}
                                                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-emerald-200 hover:shadow-lg flex items-center gap-1"
                                                >
                                                    <CheckCircle size={14} /> تفعيل
                                                </button>
                                            )}
                                            {user.status === 'active' && (
                                                <button
                                                    onClick={() => handleDeactivate(user.id)}
                                                    className="bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                                                >
                                                    <XCircle size={14} /> إيقاف
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
