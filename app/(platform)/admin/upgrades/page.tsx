"use client";

import React, { useEffect, useState } from 'react';
import { getUpgradeRequests, toggleRequestStatus } from '@/actions/upgrade-actions';
import { format } from 'date-fns';
import { CheckCircle, Clock, Mail, Phone, User as UserIcon, RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';

export default function UpgradeRequestsPage() {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        setLoading(true);
        const data = await getUpgradeRequests();
        setRequests(data);
        setLoading(false);
    };

    const handleToggleStatus = async (id: string, currentStatus: string) => {
        const result = await toggleRequestStatus(id, currentStatus);
        if (result.success) {
            toast.success('تم تحديث حالة الطلب');
            loadRequests();
        } else {
            toast.error('فشل تحديث الحالة');
        }
    };

    return (
        <div className="p-8 rtl" dir="rtl">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900">طلبات الترقية</h1>
                <button onClick={loadRequests} className="p-2 bg-slate-100 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors">
                    <RefreshCcw size={20} />
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-right">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-sm">
                        <tr>
                            <th className="p-4">المستخدم</th>
                            <th className="p-4">الخطة المطلوبة</th>
                            <th className="p-4">نص الطلب</th>
                            <th className="p-4">التاريخ</th>
                            <th className="p-4">الحالة</th>
                            <th className="p-4">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {requests.length === 0 && !loading && (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-slate-500">لا توجد طلبات ترقية حتى الآن.</td>
                            </tr>
                        )}
                        {requests.map((req) => (
                            <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                            <UserIcon size={18} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 text-sm">{req.profiles?.full_name || 'Noname'}</p>
                                            <div className="flex flex-col gap-1 mt-1 text-xs text-slate-500">
                                                <div className="flex items-center gap-1">
                                                    <Mail size={12} />
                                                    <span>{req.profiles?.email}</span>
                                                </div>
                                                {req.phone && (
                                                    <div className="flex items-center gap-1">
                                                        <Phone size={12} />
                                                        <span dir="ltr">{req.phone}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-bold">
                                        {req.plan_id}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-slate-600 max-w-xs">
                                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                        {req.notes || <span className="text-slate-400 italic">بدون ملاحظات</span>}
                                    </div>
                                </td>
                                <td className="p-4 text-sm text-slate-500 dir-ltr text-right">
                                    {format(new Date(req.created_at), 'dd/MM/yyyy HH:mm')}
                                </td>
                                <td className="p-4">
                                    {req.status === 'CONTACTED' ? (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                            <CheckCircle size={14} />
                                            تم التواصل
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700">
                                            <Clock size={14} />
                                            قيد الانتظار
                                        </span>
                                    )}
                                </td>
                                <td className="p-4">
                                    <button
                                        onClick={() => handleToggleStatus(req.id, req.status)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm border ${req.status === 'CONTACTED'
                                                ? 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                                : 'bg-white border-purple-200 text-purple-600 hover:bg-purple-50'
                                            }`}
                                    >
                                        {req.status === 'CONTACTED' ? 'إعادة إلى الانتظار' : 'تحديد كمكتمل'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
