import React, { useState } from 'react';
import {
    Users, ShoppingCart, DollarSign, TrendingUp, TrendingDown,
    Activity, MousePointer, Eye, CreditCard, Share2, Download,
    Calendar, Filter, Settings, AlertCircle, CheckCircle, BarChart2
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Legend, LineChart, Line
} from 'recharts';
import { motion } from 'framer-motion';
import { FunnelData } from '../types';

interface FunnelAnalyticsProps {
    funnel?: FunnelData | null;
}

// --- MOCK DATA ---
const KPI_DATA = [
    { title: 'إجمالي الزيارات', value: '12,450', change: '+12%', isPositive: true, icon: <Users size={24} /> },
    { title: 'عدد الطلبات', value: '845', change: '+5.4%', isPositive: true, icon: <ShoppingCart size={24} /> },
    { title: 'إجمالي الإيرادات', value: 'LYD 45,200', change: '+22%', isPositive: true, icon: <DollarSign size={24} /> },
    { title: 'معدل التحويل', value: '6.8%', change: '-1.2%', isPositive: false, icon: <TrendingUp size={24} /> },
    { title: 'متوسط الطلب', value: 'LYD 120', change: '+3%', isPositive: true, icon: <CreditCard size={24} /> },
];

const CHART_DATA = [
    { name: 'السبت', visitors: 1200, orders: 45, revenue: 4500 },
    { name: 'الأحد', visitors: 1540, orders: 55, revenue: 5500 },
    { name: 'الاثنين', visitors: 1800, orders: 85, revenue: 8500 },
    { name: 'الثلاثاء', visitors: 2200, orders: 110, revenue: 11000 },
    { name: 'الأربعاء', visitors: 1950, orders: 90, revenue: 9000 },
    { name: 'الخميس', visitors: 2500, orders: 150, revenue: 15000 },
    { name: 'الجمعة', visitors: 3100, orders: 200, revenue: 20000 },
];

const FUNNEL_STEPS_DATA = [
    { name: 'Landing Page', value: 12450, fill: '#8b5cf6' },
    { name: 'Checkout', value: 3200, fill: '#a78bfa' },
    { name: 'Upsell', value: 1200, fill: '#c4b5fd' },
    { name: 'Thank You', value: 845, fill: '#ddd6fe' },
];

const EVENTS_LOG = [
    { id: 1, event: 'Purchase', user: 'User #1234', time: 'Just now', revenue: 'LYD 150', status: 'Success' },
    { id: 2, event: 'Checkout Started', user: 'User #1235', time: '2 mins ago', revenue: '-', status: 'Pending' },
    { id: 3, event: 'Purchase', user: 'User #1236', time: '5 mins ago', revenue: 'LYD 90', status: 'Success' },
    { id: 4, event: 'Page View', user: 'Guest', time: '6 mins ago', revenue: '-', status: 'View' },
    { id: 5, event: 'Upsell Rejected', user: 'User #1230', time: '10 mins ago', revenue: '-', status: 'Failed' },
];

export const FunnelAnalytics: React.FC<FunnelAnalyticsProps> = ({ funnel }) => {
    const [dateRange, setDateRange] = useState('7d');
    const [activeChart, setActiveChart] = useState<'visitors' | 'revenue'>('visitors');
    const [integrationTab, setIntegrationTab] = useState<'pixels' | 'scripts'>('pixels');

    return (
        <div className="flex-1 bg-gray-50 dark:bg-gray-900 overflow-y-auto p-6 md:p-10 font-[Cairo] relative h-full" dir="rtl">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <BarChart2 className="text-violet-600" />
                        التحليلات: {funnel?.name || 'قمع غير معنون'}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400">تابع أداء قمعك وحسن معدلات التحويل.</p>
                </div>

                <div className="flex items-center gap-3 bg-white dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
                    {['today', '7d', '30d'].map((r) => (
                        <button
                            key={r}
                            onClick={() => setDateRange(r)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${dateRange === r ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
                        >
                            {r === 'today' ? 'اليوم' : r === '7d' ? 'آخر 7 أيام' : 'آخر 30 يوم'}
                        </button>
                    ))}
                    <div className="w-[1px] h-6 bg-gray-200 dark:bg-gray-700 mx-1"></div>
                    <button className="flex items-center gap-2 px-3 py-2 text-gray-500 text-sm hover:text-gray-700">
                        <Calendar size={16} /> مخصص
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 text-violet-600 text-sm hover:bg-violet-50 rounded-md">
                        <Download size={16} /> تصدير
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {KPI_DATA.map((kpi, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-gray-500 dark:text-gray-300">
                                {kpi.icon}
                            </div>
                            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${kpi.isPositive ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                {kpi.isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                {kpi.change}
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{kpi.value}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{kpi.title}</p>
                    </motion.div>
                ))}
            </div>

            {/* Main Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">

                {/* Traffic / Revenue Chart */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">تحليل الأداء</h3>
                        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                            <button
                                onClick={() => setActiveChart('visitors')}
                                className={`px-3 py-1 text-sm rounded-md transition-all ${activeChart === 'visitors' ? 'bg-white shadow text-violet-600' : 'text-gray-500'}`}
                            >
                                الزيارات
                            </button>
                            <button
                                onClick={() => setActiveChart('revenue')}
                                className={`px-3 py-1 text-sm rounded-md transition-all ${activeChart === 'revenue' ? 'bg-white shadow text-violet-600' : 'text-gray-500'}`}
                            >
                                الإيرادات
                            </button>
                        </div>
                    </div>
                    <div className="h-[300px] w-full" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                            {activeChart === 'visitors' ? (
                                <AreaChart data={CHART_DATA}>
                                    <defs>
                                        <linearGradient id="colorVis" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF' }} />
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Area type="monotone" dataKey="visitors" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorVis)" />
                                </AreaChart>
                            ) : (
                                <BarChart data={CHART_DATA}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF' }} />
                                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="revenue" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={40} />
                                </BarChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Funnel Drop-off */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-6">مراحل التحويل</h3>
                    <div className="space-y-6">
                        {FUNNEL_STEPS_DATA.map((step, i) => (
                            <div key={i} className="relative">
                                <div className="flex justify-between text-sm mb-2 font-medium">
                                    <span className="text-gray-700 dark:text-gray-200">{step.name}</span>
                                    <span className="text-gray-900 dark:text-white font-bold">{step.value.toLocaleString()}</span>
                                </div>
                                <div className="h-3 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full"
                                        style={{ width: `${(step.value / FUNNEL_STEPS_DATA[0].value) * 100}%`, backgroundColor: step.fill }}
                                    ></div>
                                </div>
                                {i < FUNNEL_STEPS_DATA.length - 1 && (
                                    <div className="absolute left-1/2 -bottom-4 transform -translate-x-1/2 text-xs text-gray-400 bg-white dark:bg-gray-800 px-1">
                                        ↓ {Math.round((FUNNEL_STEPS_DATA[i + 1].value / step.value) * 100)}%
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700 text-center">
                        <p className="text-sm text-gray-500">إجمالي معدل التحويل</p>
                        <p className="text-2xl font-bold text-green-600 mt-1">6.8%</p>
                    </div>
                </div>

            </div>

            {/* Bottom Section: Events & Pixels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Real-time Events */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                            <Activity size={18} className="text-green-500" /> النشاط المباشر
                        </h3>
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="text-right text-gray-500 text-xs uppercase bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <tr>
                                    <th className="p-3 rounded-r-lg">الحدث</th>
                                    <th className="p-3">المستخدم</th>
                                    <th className="p-3">القيمة</th>
                                    <th className="p-3 rounded-l-lg">الوقت</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {EVENTS_LOG.map((event) => (
                                    <tr key={event.id} className="text-sm">
                                        <td className="p-3 font-medium text-gray-800 dark:text-gray-200">{event.event}</td>
                                        <td className="p-3 text-gray-500">{event.user}</td>
                                        <td className="p-3 font-bold text-gray-900 dark:text-white">{event.revenue}</td>
                                        <td className="p-3 text-gray-400">{event.time}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pixel Integration */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4 border-b border-gray-100 dark:border-gray-700 mb-6">
                        <button
                            onClick={() => setIntegrationTab('pixels')}
                            className={`pb-4 px-2 font-medium text-sm transition-all border-b-2 ${integrationTab === 'pixels' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}
                        >
                            تتبع بكسل
                        </button>
                        <button
                            onClick={() => setIntegrationTab('scripts')}
                            className={`pb-4 px-2 font-medium text-sm transition-all border-b-2 ${integrationTab === 'scripts' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}
                        >
                            أكواد مخصصة
                        </button>
                    </div>

                    <div className="space-y-4">
                        {integrationTab === 'pixels' ? (
                            <>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                        <span className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center text-white text-xs">f</span> Facebook Pixel ID
                                    </label>
                                    <input type="text" placeholder="Ex: 1234567890" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500 outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                        <span className="w-5 h-5 rounded bg-black flex items-center justify-center text-white text-xs">d</span> TikTok Pixel ID
                                    </label>
                                    <input type="text" placeholder="Ex: C3MK..." className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500 outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                        <span className="w-5 h-5 rounded bg-orange-500 flex items-center justify-center text-white text-xs">G</span> Google Analytics (G4)
                                    </label>
                                    <input type="text" placeholder="Ex: G-XXXXXXXX" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500 outline-none" />
                                </div>
                            </>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-1 block">Head Code</label>
                                    <textarea className="w-full h-24 p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-xs font-mono focus:ring-2 focus:ring-violet-500 outline-none" placeholder="<script>...</script>"></textarea>
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-1 block">Body Code</label>
                                    <textarea className="w-full h-24 p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-xs font-mono focus:ring-2 focus:ring-violet-500 outline-none" placeholder="<script>...</script>"></textarea>
                                </div>
                            </div>
                        )}
                        <button className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl transition-all shadow-md">
                            حفظ الإعدادات
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};
