"use client";
import React, { useState } from 'react';
import { Users, Eye, Clock, Activity, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

// --- MOCK DATA ---
const TRAFFIC_DATA = [
    { name: 'السبت', visitors: 140, views: 280 },
    { name: 'الأحد', visitors: 200, views: 420 },
    { name: 'الاثنين', visitors: 180, views: 350 },
    { name: 'الثلاثاء', visitors: 250, views: 500 },
    { name: 'الأربعاء', visitors: 300, views: 650 },
    { name: 'الخميس', visitors: 280, views: 520 },
    { name: 'الجمعة', visitors: 400, views: 800 },
];

const TOP_PAGES = [
    { url: '/home', views: 1200, percentage: 65 },
    { url: '/pricing', views: 450, percentage: 25 },
    { url: '/contact', views: 120, percentage: 7 },
    { url: '/blog/post-1', views: 80, percentage: 3 },
];

const TRAFFIC_SOURCES = [
    { name: 'Google', value: 40, color: '#8b5cf6' }, // Violet
    { name: 'Social', value: 35, color: '#f43f5e' }, // Rose
    { name: 'Direct', value: 25, color: '#0ea5e9' }, // Sky
];

export default function SiteAnalyticsPage() {
    const [dateRange, setDateRange] = useState('7days');

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* 1. Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">تحليل الزيارات</h1>
                    <p className="text-slate-500">تابع أداء موقعك واعرف من أين يأتي زوارك.</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-1 flex items-center">
                    <Calendar size={16} className="mr-3 ml-2 text-slate-400" />
                    <select
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                        className="bg-transparent text-sm font-bold text-slate-600 outline-none cursor-pointer"
                    >
                        <option value="7days">آخر 7 أيام</option>
                        <option value="30days">آخر 30 يوم</option>
                        <option value="90days">آخر 3 أشهر</option>
                    </select>
                </div>
            </div>

            {/* 2. Top Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={<Users size={20} />}
                    label="إجمالي الزوار"
                    value="1,240"
                    trend="+12%"
                    isPositive={true}
                    color="violet"
                />
                <StatCard
                    icon={<Eye size={20} />}
                    label="مشاهدات الصفحة"
                    value="3,850"
                    trend="+8.5%"
                    isPositive={true}
                    color="blue"
                />
                <StatCard
                    icon={<Clock size={20} />}
                    label="متوسط البقاء"
                    value="02:15"
                    trend="-3%"
                    isPositive={false}
                    color="orange"
                />
                <StatCard
                    icon={<Activity size={20} />}
                    label="معدل الارتداد"
                    value="45%"
                    trend="-2%"
                    isPositive={true} // Lower bounce rate is good, but for simplicity let's keep visual logic consistent or custom
                    color="rose"
                    trendLabel="تحسن"
                />
            </div>

            {/* 3. Main Traffic Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg text-slate-800">نظرة عامة على الزيارات</h3>
                    <div className="flex gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-violet-500"></span>
                            <span className="text-slate-500">مشاهدات</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-blue-400"></span>
                            <span className="text-slate-500">زوار</span>
                        </div>
                    </div>
                </div>
                <div className="h-[350px] w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={TRAFFIC_DATA} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                itemStyle={{ fontFamily: 'var(--font-ibm-arabic)', fontWeight: 'bold' }}
                            />
                            <Area type="monotone" dataKey="views" name="مشاهدات" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                            <Area type="monotone" dataKey="visitors" name="زوار" stroke="#60a5fa" strokeWidth={3} fillOpacity={1} fill="url(#colorVisitors)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 4. Secondary Metrics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-12">

                {/* Top Pages */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                    <h3 className="font-bold text-lg text-slate-800 mb-6">الصفحات الأكثر زيارة</h3>
                    <div className="space-y-4">
                        {TOP_PAGES.map((page, idx) => (
                            <div key={idx} className="flex flex-col gap-2">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-bold text-slate-700 dir-ltr text-right">{page.url}</span>
                                    <span className="font-mono text-slate-500">{page.views}</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-violet-500 h-full rounded-full transition-all duration-1000"
                                        style={{ width: `${page.percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="mt-auto pt-6 text-violet-600 font-bold text-sm hover:underline text-right">
                        عرض التقرير الكامل
                    </button>
                </div>

                {/* Traffic Sources */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-lg text-slate-800 mb-6">مصادر الزيارات</h3>
                    <div className="flex flex-col md:flex-row items-center gap-8 h-full">
                        {/* Chart */}
                        <div className="w-48 h-48 relative flex-shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={TRAFFIC_SOURCES}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                        cornerRadius={4}
                                    >
                                        {TRAFFIC_SOURCES.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            {/* Center Label */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-xl font-bold text-slate-800">100%</span>
                            </div>
                        </div>

                        {/* Legend */}
                        <div className="flex-1 space-y-4 w-full">
                            {TRAFFIC_SOURCES.map((source, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }}></div>
                                        <span className="font-bold text-slate-700 text-sm">{source.name}</span>
                                    </div>
                                    <span className="font-bold text-slate-600">{source.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Stats Card Component
const StatCard = ({ icon, label, value, trend, isPositive, color, trendLabel }: any) => {
    const colorClasses: Record<string, string> = {
        violet: 'bg-violet-50 text-violet-600',
        blue: 'bg-blue-50 text-blue-600',
        orange: 'bg-orange-50 text-orange-600',
        rose: 'bg-rose-50 text-rose-600',
    };

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-violet-200 hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClasses[color]} group-hover:scale-110 transition-transform`}>
                    {icon}
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {trend}
                    {trendLabel && <span className="opacity-70 font-normal mr-1">({trendLabel})</span>}
                </div>
            </div>
            <div>
                <p className="text-slate-500 text-sm font-medium mb-1">{label}</p>
                <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
            </div>
        </div>
    );
};
