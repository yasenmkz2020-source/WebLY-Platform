"use client";
import React from 'react';
import { Calendar } from 'lucide-react';

const transactions = [
    { id: "#ORD-001", customer: "Ahmed Ali", amount: "150 LYD", status: "completed", date: "12/12/2023" },
    { id: "#ORD-002", customer: "Sara Smith", amount: "450 LYD", status: "completed", date: "11/12/2023" },
    { id: "#ORD-003", customer: "Khaled Omar", amount: "90 LYD", status: "failed", date: "10/12/2023" },
];

export default function SalesPage() {
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 2000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-slate-800">المبيعات (Sales)</h1>
                <button className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 flex items-center gap-2 hover:bg-white bg-slate-50">
                    <Calendar size={16} /> <span>هذا الشهر</span>
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-right">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold">
                        <tr>
                            <th className="p-4">رقم الطلب</th>
                            <th className="p-4">العميل</th>
                            <th className="p-4">المبلغ</th>
                            <th className="p-4 text-center">الحالة</th>
                            <th className="p-4">التاريخ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {isLoading ? (
                            // Shimmer Loading Effect
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-16"></div></td>
                                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-32"></div></td>
                                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-20"></div></td>
                                    <td className="p-4"><div className="h-6 bg-slate-100 rounded w-16 mx-auto"></div></td>
                                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-24"></div></td>
                                </tr>
                            ))
                        ) : (
                            transactions.map(tx => (
                                <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-4 font-mono text-slate-600 text-sm">{tx.id}</td>
                                    <td className="p-4 font-bold text-slate-800">{tx.customer}</td>
                                    <td className="p-4 font-bold text-slate-800">{tx.amount}</td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${tx.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                                            {tx.status === 'completed' ? 'مكتمل' : 'فشل'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-slate-500">{tx.date}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
