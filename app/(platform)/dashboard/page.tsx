"use client";
import React from 'react';
import { Plus, Users, DollarSign, Box, Clock, Rocket, ChevronDown, HelpCircle, PlayCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';
import { useSearchParams, useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';

// Helper to generate last 7 days dynamically
const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push({
            name: d.toLocaleDateString('ar-LY', { weekday: 'long' }),
            value: Math.floor(Math.random() * 500) + 300,
        });
    }
    return days;
};

const data30Days = [
    { name: 'الأسبوع 1', value: 2400 },
    { name: 'الأسبوع 2', value: 1300 },
    { name: 'الأسبوع 3', value: 4500 },
    { name: 'الأسبوع 4', value: 3800 },
];

const data90Days = [
    { name: 'أكتوبر', value: 12000 },
    { name: 'نوفمبر', value: 18500 },
    { name: 'ديسمبر', value: 24500 },
];

export default function Dashboard() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [isStatusOpen, setIsStatusOpen] = React.useState(false);
    const [timeRange, setTimeRange] = React.useState('7days');

    // Memoize the 7-day data so it doesn't change on re-renders
    const data7Days = React.useMemo(() => getLast7Days(), []);

    const chartData = React.useMemo(() => {
        switch (timeRange) {
            case '30days': return data30Days;
            case '90days': return data90Days;
            default: return data7Days;
        }
    }, [timeRange, data7Days]);

    // Celebration logic moved to editor page
    React.useEffect(() => {
        // logic removed
    }, []);

    return (
        <>
            <div className="flex justify-between items-center mb-8">
                <h1 id="tour-dashboard-title" className="text-2xl font-bold text-slate-800">لوحة التحكم</h1>

                {/* System Status Center */}
                <div className="relative">
                    <button
                        onClick={() => setIsStatusOpen(!isStatusOpen)}
                        className="bg-slate-100 hover:bg-slate-200/80 backdrop-blur-sm text-slate-600 px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 transition-all border border-slate-200"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span>جميع الأنظمة تعمل</span>
                        <ChevronDown size={14} className={`transition-transform duration-200 ${isStatusOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isStatusOpen && (
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                            <div className="p-1">
                                <button className="w-full text-right px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors">
                                    <HelpCircle size={16} className="text-slate-400" />
                                    مركز المساعدة
                                </button>
                                <button
                                    onClick={() => {
                                        window.dispatchEvent(new Event('webly_start_onboarding'));
                                        setIsStatusOpen(false);
                                    }}
                                    className="w-full text-right px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors"
                                >
                                    <PlayCircle size={16} className="text-slate-400" />
                                    دليل الاستخدام
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>


            {/* Top Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* 1. Purple Main Card (Right Side in RTL) */}
                <div id="tour-sales-card" className="bg-linear-to-br from-brand-600 to-fuchsia-600 rounded-2xl p-6 text-white shadow-xl shadow-brand-500/20 flex flex-col justify-center relative overflow-hidden h-40 group hover:scale-[1.02] transition-transform duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none z-0"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full blur-xl -ml-5 -mb-5 pointer-events-none z-0"></div>

                    {/* Sparkline Chart */}
                    <div className="absolute inset-0 z-0 opacity-30 translate-y-8">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[
                                { v: 4000 }, { v: 3000 }, { v: 5000 }, { v: 2780 }, { v: 1890 }, { v: 6390 }, { v: 8490 }
                            ]}>
                                <defs>
                                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#fff" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#fff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="v" stroke="#fff" fill="url(#salesGradient)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <h3 className="text-brand-100 font-medium mb-1 relative z-10 flex items-center gap-2">
                        <DollarSign size={16} />
                        إجمالي المبيعات
                    </h3>
                    <div className="text-3xl md:text-4xl font-bold mb-2 relative z-10">24,500 <span className="text-sm md:text-2xl font-normal opacity-80">ل.د</span></div>
                    <div className="inline-block bg-white/20 px-2 py-1 rounded text-xs backdrop-blur-sm w-fit border border-white/20 relative z-10">
                        +12% هذا الشهر
                    </div>
                </div>

                {/* 2. White Stat Card */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center h-40 hover:border-brand-200 hover:scale-[1.01] transition-all duration-200 group">
                    <div className="w-10 h-10 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Users size={20} />
                    </div>
                    <h3 className="text-slate-500 font-medium mb-1 text-sm">الزيارات النشطة</h3>
                    <div className="text-3xl font-bold text-slate-800 mb-1">1,240</div>
                    <div className="text-xs text-green-600 flex items-center gap-1 font-bold">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        مباشر الآن
                    </div>
                </div>

                {/* 3. White Stat Card */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center h-40 hover:border-brand-200 hover:scale-[1.01] transition-all duration-200 group">
                    <div className="w-10 h-10 rounded-full bg-fuchsia-50 text-fuchsia-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Box size={20} />
                    </div>
                    <h3 className="text-slate-500 font-medium mb-1 text-sm">أقماع نشطة</h3>
                    <div className="text-3xl font-bold text-slate-800 mb-1">3</div>
                    <div className="text-xs text-slate-400">من أصل 10 في خطتك</div>
                </div>
            </div>

            {/* Conversion Widget */}
            {/* Revenue Analytics Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-8 mt-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800">تحليل الإيرادات</h3>
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-lg px-3 py-1 outline-none cursor-pointer focus:ring-2 focus:ring-purple-500/20"
                    >
                        <option value="7days">أخر 7 أيام</option>
                        <option value="30days">أخر 30 يوم</option>
                        <option value="90days">أخر 3 أشهر</option>
                    </select>
                </div>

                <div className="h-[300px] w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart key={timeRange} data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number) => [`${value} د.ل`, 'الإيرادات']}
                                labelStyle={{ fontFamily: 'var(--font-ibm-arabic)', textAlign: 'right', marginBottom: '4px', color: '#64748b' }}
                                itemStyle={{ fontFamily: 'var(--font-ibm-arabic)', color: '#8b5cf6', fontWeight: 'bold' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke="#8b5cf6"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorRevenue)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>


            {/* Bottom Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20 lg:pb-0">

                {/* Quick Actions */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:scale-[1.02] transition-all duration-200">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-slate-800">إجراءات سريعة</h3>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Action 1 */}
                        <button className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-100 hover:bg-brand-50 hover:border-brand-200 transition-all group">
                            <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 group-hover:bg-white flex items-center justify-center transition-colors">
                                <DollarSign size={20} />
                            </div>
                            <span className="text-xs font-bold text-slate-600 group-hover:text-brand-700">المبيعات</span>
                        </button>
                        {/* Action 2 */}
                        <button className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-100 hover:bg-brand-50 hover:border-brand-200 transition-all group">
                            <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 group-hover:bg-white flex items-center justify-center transition-colors">
                                <Box size={20} />
                            </div>
                            <span className="text-xs font-bold text-slate-600 group-hover:text-brand-700">الأصول</span>
                        </button>
                        {/* Action 3 */}
                        <button className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-100 hover:bg-brand-50 hover:border-brand-200 transition-all group">
                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 group-hover:bg-white flex items-center justify-center transition-colors">
                                <Users size={20} />
                            </div>
                            <span className="text-xs font-bold text-slate-600 group-hover:text-brand-700">فريق العمل</span>
                        </button>
                        {/* Action 4 (New Funnel) */}
                        <button className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-brand-300 hover:bg-brand-50 transition-all group">
                            <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-white group-hover:text-brand-600 flex items-center justify-center text-slate-500 transition-colors">
                                <Plus size={20} />
                            </div>
                            <span className="text-xs font-bold text-slate-500 group-hover:text-brand-700">قمع جديد</span>
                        </button>
                    </div>
                </div>

                {/* Monthly Sales Goal (Circular Progress) */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center h-full min-h-[250px] hover:scale-[1.02] transition-all duration-200">
                    <div className="w-full flex justify-between items-center mb-2">
                        <h3 className="font-bold text-slate-800">هدف المبيعات الشهري</h3>
                        <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">ديسمبر</span>
                    </div>

                    <div className="flex-1 flex items-center justify-center w-full relative">
                        <div className="relative w-48 h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadialBarChart
                                    innerRadius="80%"
                                    outerRadius="100%"
                                    barSize={20}
                                    data={[{ name: 'sales', value: 24500, fill: '#8b5cf6' }]}
                                    startAngle={90}
                                    endAngle={-270}
                                >
                                    <PolarAngleAxis type="number" domain={[0, 50000]} angleAxisId={0} tick={false} />
                                    <RadialBar background dataKey="value" cornerRadius={10} />
                                </RadialBarChart>
                            </ResponsiveContainer>
                            {/* Center Text */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-3xl font-bold text-slate-800">49%</span>
                                <span className="text-xs text-slate-400">مكتمل</span>
                            </div>
                        </div>
                    </div>

                    <div className="w-full flex justify-between items-center mt-4 text-sm">
                        <div>
                            <p className="text-slate-400 text-xs">الحالي</p>
                            <p className="font-bold text-violet-600">24,500 د.ل</p>
                        </div>
                        <div className="text-left">
                            <p className="text-slate-400 text-xs">الهدف</p>
                            <p className="font-bold text-slate-800">50,000 د.ل</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
