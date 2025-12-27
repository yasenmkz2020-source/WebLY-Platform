"use client";

import React, { useState } from 'react';
import { Eye, X, User, CheckCircle, Clock } from 'lucide-react';

interface Submission {
    id: string;
    type: 'lead' | 'sale';
    customer_data: any;
    created_at: string;
    funnels?: { name: string } | null;
}

interface LeadsClientViewProps {
    submissions: Submission[];
}

export default function LeadsClientView({ submissions }: LeadsClientViewProps) {
    const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleString('ar-LY', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            hour12: true
        });
    };

    const getCustomerName = (data: any) => {
        return data.name || data.fullName || data.email || 'زائر';
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-right">
                    <thead className="bg-slate-50 text-slate-500 text-sm">
                        <tr>
                            <th className="p-4 font-bold">النوع</th>
                            <th className="p-4 font-bold">العميل</th>
                            <th className="p-4 font-bold">القمع (Funnel)</th>
                            <th className="p-4 font-bold">التاريخ</th>
                            <th className="p-4 font-bold w-20">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {submissions.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-slate-400">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                                            <User size={24} />
                                        </div>
                                        <p>لا توجد طلبات حتى الآن.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            submissions.map((sub) => (
                                <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-4">
                                        {sub.type === 'lead' ? (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-pink-100 text-pink-700">
                                                <User size={12} />
                                                عميل محتمل
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                                <CheckCircle size={12} />
                                                مبيعة
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4 font-bold text-slate-700">
                                        {getCustomerName(sub.customer_data)}
                                    </td>
                                    <td className="p-4 text-slate-600 text-sm">
                                        {sub.funnels?.name || '-'}
                                    </td>
                                    <td className="p-4 text-slate-500 text-sm font-mono dir-ltr">
                                        {formatTime(sub.created_at)}
                                    </td>
                                    <td className="p-4">
                                        <button
                                            onClick={() => setSelectedSubmission(sub)}
                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                            title="عرض التفاصيل"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Details Modal */}
            {selectedSubmission && (
                <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 rtl" dir="rtl">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="font-bold text-lg text-slate-800">تفاصيل الطلب</h3>
                                <p className="text-sm text-slate-500">
                                    {selectedSubmission.type === 'lead' ? 'بيانات العميل المحتمل' : 'تفاصيل المبيعة'}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedSubmission(null)}
                                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 max-h-[70vh] overflow-y-auto">
                            <div className="space-y-4">
                                {/* Metadata Card */}
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-slate-500">تاريخ الطلب:</span>
                                        <span className="font-bold text-slate-700" dir="ltr">{formatTime(selectedSubmission.created_at)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">القمع:</span>
                                        <span className="font-bold text-slate-700">{selectedSubmission.funnels?.name || 'غير معروف'}</span>
                                    </div>
                                </div>

                                {/* Dynamic Data List */}
                                <div className="space-y-3">
                                    <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2">البيانات المسجلة</h4>
                                    {Object.entries(selectedSubmission.customer_data).map(([key, value]) => (
                                        <div key={key} className="flex justify-between py-2 border-b border-slate-50 last:border-0 hover:bg-slate-50 px-2 rounded-lg transition-colors">
                                            <span className="text-slate-500 font-medium capitalize">{key.replace(/_/g, ' ')}</span>
                                            <span className="font-bold text-slate-800 text-left max-w-[200px] truncate" title={String(value)}>
                                                {String(value)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                            <button
                                onClick={() => setSelectedSubmission(null)}
                                className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl transition-colors"
                            >
                                إغلاق
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
