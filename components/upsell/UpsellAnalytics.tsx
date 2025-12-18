import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, Percent, TrendingUp, Users, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const UpsellAnalytics: React.FC<{ funnelId: string }> = ({ funnelId }) => {
    // Mock Data
    const summaryData = [
        { label: 'إجمالي إيرادات الترقيات', value: '4,500 د.ل', subValue: '+15.3%', trend: 'up', icon: <DollarSign size={20} /> },
        { label: 'معدل قبول الترقية', value: '25.4%', subValue: '+2.1%', trend: 'up', icon: <Percent size={20} /> },
        { label: 'متوسط قيمة الطلب (AOV)', value: '185 د.ل', subValue: '-1.4%', trend: 'down', icon: <Users size={20} /> },
    ];

    const chartData = [
        { name: '1 Dec', revenue: 400, base: 1200 },
        { name: '2 Dec', revenue: 300, base: 1100 },
        { name: '3 Dec', revenue: 600, base: 1500 },
        { name: '4 Dec', revenue: 800, base: 1800 },
        { name: '5 Dec', revenue: 500, base: 1300 },
        { name: '6 Dec', revenue: 900, base: 2000 },
        { name: '7 Dec', revenue: 750, base: 1600 },
    ];

    const offersData = [
        { name: 'ترقية الحزمة الماسية', views: 850, accepts: 215, rate: '25.2%', revenue: '3,200 د.ل' },
        { name: 'إضافة الاستشارة الخاصة', views: 420, accepts: 45, rate: '10.7%', revenue: '900 د.ل' },
        { name: 'تراجع: الكتاب الإلكتروني', views: 180, accepts: 80, rate: '44.4%', revenue: '400 د.ل' },
    ];

    return (
        <div className="flex-1 h-full overflow-y-auto bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">لوحة التحليلات</h2>
                        <p className="text-gray-500 text-sm">أداء قمع الترقية خلال آخر 7 أيام</p>
                    </div>
                    <select className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-bold shadow-sm outline-none">
                        <option>آخر 7 أيام</option>
                        <option>آخر 30 يوم</option>
                        <option>هذا الشهر</option>
                    </select>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {summaryData.map((item, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium mb-1">{item.label}</p>
                                <h3 className="text-3xl font-bold text-gray-900 mb-2">{item.value}</h3>
                                <div className={`flex items-center gap-1 text-xs font-bold ${item.trend === 'up' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'} px-2 py-1 rounded-full w-fit`}>
                                    {item.trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                    {item.subValue}
                                </div>
                            </div>
                            <div className="p-3 bg-gray-50 rounded-xl text-gray-400">
                                {item.icon}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Graph */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-lg text-gray-900 mb-6">الإيرادات اليومية (مقارنة الأساسي vs الترقية)</h3>
                    <div className="h-[300px] w-full" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Line type="monotone" dataKey="base" name="إيرادات الطلبات الأساسية" stroke="#cbd5e1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                <Line type="monotone" dataKey="revenue" name="إيرادات الترقيات" stroke="#7c3aed" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Offer Performance Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="font-bold text-lg text-gray-900">أداء العروض والصفحات</h3>
                    </div>
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-4">اسم العرض</th>
                                <th className="px-6 py-4">مرات العرض (Views)</th>
                                <th className="px-6 py-4">مرات القبول (Sales)</th>
                                <th className="px-6 py-4">معدل التحويل</th>
                                <th className="px-6 py-4">الإيراد الكلي</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {offersData.map((offer, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-gray-900">{offer.name}</td>
                                    <td className="px-6 py-4 text-gray-600">{offer.views}</td>
                                    <td className="px-6 py-4 text-gray-600">{offer.accepts}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${parseInt(offer.rate) > 20 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {offer.rate}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-violet-600">{offer.revenue}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    );
};
