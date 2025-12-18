"use client";
import React, { useMemo } from 'react';
import { Plus, TrendingUp, ShoppingBag, MoreVertical } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

const upsells = [
    {
        id: 1,
        name: "ترقية ما بعد الشراء - عقارات",
        product: "استشارة خاصة",
        conversion: "15%",
        revenue: "1,200 LYD",
        status: "active",
        trendData: [
            { v: 10 }, { v: 15 }, { v: 8 }, { v: 22 }, { v: 18 }, { v: 35 }, { v: 30 }, { v: 45 }, { v: 38 }, { v: 55 }
        ]
    },
    {
        id: 2,
        name: "عرض إضافي - دورة",
        product: "كتاب إلكتروني",
        conversion: "8%",
        revenue: "350 LYD",
        status: "paused",
        trendData: [
            { v: 40 }, { v: 35 }, { v: 20 }, { v: 25 }, { v: 15 }, { v: 10 }, { v: 18 }, { v: 12 }, { v: 5 }, { v: 8 }
        ]
    },
];

export default function UpsellsPage() {
    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 mb-1">قمع الترقيات (Upsells)</h1>
                    <p className="text-slate-500 text-sm">إدارة عروض البيع الإضافي (Upsell) والبيع المتقاطع (Cross-sell)</p>
                </div>
                <button className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-sm transition-all shadow-violet-500/20">
                    <Plus size={18} />
                    <span>إنشاء عرض جديد</span>
                </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-violet-200 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs font-bold">معدل التحويل</p>
                        <p className="text-xl font-bold text-slate-800">12.5%</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-violet-200 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center">
                        <ShoppingBag size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs font-bold">إيرادات الترقيات</p>
                        <p className="text-xl font-bold text-slate-800">1,550 LYD</p>
                    </div>
                </div>
            </div>

            {/* Upsells List */}
            <div className="grid grid-cols-1 gap-4">
                {upsells.map(item => (
                    <div key={item.id} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between hover:shadow-md transition-all hover:border-violet-200 group">
                        <div className="flex items-center gap-4 mb-4 md:mb-0 min-w-[300px]">
                            <div className="w-12 h-12 rounded-lg bg-slate-100 group-hover:bg-violet-100 group-hover:text-violet-600 flex items-center justify-center text-slate-400 transition-colors">
                                <ShoppingBag size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">{item.name}</h3>
                                <p className="text-sm text-slate-500">المنتج: {item.product}</p>
                            </div>
                        </div>

                        {/* Drop-off Map Visual */}
                        <div className="hidden xl:flex items-end gap-1 h-12 mx-4 opacity-70 hover:opacity-100 transition-opacity" title="Behavioral Drop-off Map">
                            <div className="w-3 h-full bg-slate-200 rounded-sm relative group/bar">
                                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 text-[10px] bg-slate-800 text-white px-1 rounded opacity-0 group-hover/bar:opacity-100 whitespace-nowrap">Views</div>
                            </div>
                            <div className="w-4 h-0.5 bg-slate-100 mb-2"></div>
                            <div className="w-3 h-3/5 bg-purple-200 rounded-sm relative group/bar">
                                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 text-[10px] bg-slate-800 text-white px-1 rounded opacity-0 group-hover/bar:opacity-100 whitespace-nowrap">Clicks</div>
                            </div>
                            <div className="w-4 h-0.5 bg-slate-100 mb-2"></div>
                            <div className="w-3 h-1/3 bg-green-400 rounded-sm relative group/bar">
                                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 text-[10px] bg-slate-800 text-white px-1 rounded opacity-0 group-hover/bar:opacity-100 whitespace-nowrap">Sales</div>
                            </div>
                        </div>

                        {/* Sparkline Chart */}
                        <div className="flex-1 h-12 md:max-w-[150px] mx-8 hidden md:block opacity-50 group-hover:opacity-100 transition-opacity">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={item.trendData}>
                                    <defs>
                                        <linearGradient id={`colorTrend-${item.id}`} x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <Area
                                        type="monotone"
                                        dataKey="v"
                                        stroke="#8b5cf6"
                                        strokeWidth={2}
                                        fill={`url(#colorTrend-${item.id})`}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>


                        <div className="flex items-center gap-8">
                            <div className="text-center">
                                <p className="text-xs text-slate-400">التحويل</p>
                                <p className="font-bold text-green-600">{item.conversion}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-slate-400">الإيراد</p>
                                <p className="font-bold text-slate-800">{item.revenue}</p>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold ${item.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                                {item.status === 'active' ? 'نشط' : 'متوقف'}
                            </div>
                            <button className="text-slate-400 hover:text-violet-600 transition-colors">
                                <MoreVertical size={20} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
