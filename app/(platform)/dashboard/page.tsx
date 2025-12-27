"use client";
import React, { useEffect, useState } from 'react';
import { Plus, Users, DollarSign, Box, Clock, Rocket, ChevronDown, HelpCircle, PlayCircle, ExternalLink, Edit, MoreVertical, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';
import { useSearchParams, useRouter } from 'next/navigation';
// 👇 CHANGED: Import from the new @supabase/ssr package
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';
import { CreateSiteWizard } from '@/components/sites/CreateSiteWizard';
import { toast } from 'sonner';

// ... (Keep your helper functions like getLast7Days, data30Days, data90Days exactly the same) ...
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
    // 👇 CHANGED: Initialize the client manually with env vars
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const searchParams = useSearchParams();
    const router = useRouter();

    // ... (The rest of your code stays EXACTLY the same) ...
    // UI State
    const [isStatusOpen, setIsStatusOpen] = React.useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
    const [timeRange, setTimeRange] = React.useState('7days');

    // Data State
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<any>(null);
    const [sites, setSites] = useState<any[]>([]);
    const [pendingRequest, setPendingRequest] = useState<any>(null);

    // Fetch Real Data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                // 1. Get Profile (Plan & Name)
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();
                setProfile(profileData);

                // 2. Get Sites
                const { data: sitesData } = await supabase
                    .from('sites')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });
                setSites(sitesData || []);

                // 3. Check for Pending Requests (Cash on Delivery)
                const { data: requestData } = await supabase
                    .from('upgrade_requests')
                    .select('*')
                    .eq('user_id', user.id)
                    .eq('status', 'pending')
                    .order('created_at', { ascending: false })
                    .limit(1)
                    .single();

                if (requestData) setPendingRequest(requestData);

            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [supabase]);

    // ... (Keep the rest of the render logic, charts, and return statement exactly as before) ...

    // Memoize the 7-day data so it doesn't change on re-renders
    const data7Days = React.useMemo(() => getLast7Days(), []);

    const chartData = React.useMemo(() => {
        switch (timeRange) {
            case '30days': return data30Days;
            case '90days': return data90Days;
            default: return data7Days;
        }
    }, [timeRange, data7Days]);

    // Helper: Plan Badge Color
    const getPlanBadge = (tier: string) => {
        switch (tier) {
            case 'vip_plus': return <span className="bg-amber-100 text-amber-700 border border-amber-200 text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1">👑 VIP+</span>;
            case 'vip': return <span className="bg-purple-100 text-purple-700 border border-purple-200 text-xs px-2 py-0.5 rounded-full font-bold">💎 VIP</span>;
            case 'business': return <span className="bg-blue-100 text-blue-700 border border-blue-200 text-xs px-2 py-0.5 rounded-full font-bold">💼 Business</span>;
            case 'solo': return <span className="bg-slate-100 text-slate-700 border border-slate-200 text-xs px-2 py-0.5 rounded-full font-bold">⚡ Solo</span>;
            default: return <span className="bg-gray-100 text-gray-500 border border-gray-200 text-xs px-2 py-0.5 rounded-full">مجاني</span>;
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">جاري تحميل لوحة التحكم...</div>;

    return (
        <>
            <CreateSiteWizard
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
            {/* 🚨 Pending Payment Alert */}
            {pendingRequest && (
                <div className="bg-amber-50 border-r-4 border-amber-400 p-4 rounded-lg mb-8 flex items-start gap-4 shadow-sm animate-in slide-in-from-top-2">
                    <div className="bg-amber-100 p-2 rounded-full text-amber-600">
                        <Clock size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-amber-900">طلب الترقية قيد المراجعة</h3>
                        <p className="text-sm text-amber-700 mt-1">
                            طلبك للترقية إلى باقة <span className="font-bold">{pendingRequest.target_plan}</span> قيد الانتظار.
                            سيقوم مندوب التوصيل بالتواصل معك قريباً على الرقم <span dir="ltr" className="font-mono">{pendingRequest.phone_number}</span> لاستلام المبلغ.
                        </p>
                    </div>
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 id="tour-dashboard-title" className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                        مرحباً، {profile?.full_name || 'مستخدم ويبلي'} 👋
                        {profile && getPlanBadge(profile.subscription_tier)}
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">هنا نظرة عامة على أداء مواقعك ومبيعاتك.</p>
                </div>

                {/* System Status Center */}
                <div className="relative">
                    <button
                        onClick={() => setIsStatusOpen(!isStatusOpen)}
                        className="bg-white hover:bg-slate-50 text-slate-600 px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 transition-all border border-slate-200 shadow-sm"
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
                {/* 1. Purple Main Card */}
                <div id="tour-sales-card" className="bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-2xl p-6 text-white shadow-xl shadow-violet-500/20 flex flex-col justify-center relative overflow-hidden h-40 group hover:scale-[1.02] transition-transform duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none z-0"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full blur-xl -ml-5 -mb-5 pointer-events-none z-0"></div>

                    {/* Sparkline Chart */}
                    <div className="absolute inset-0 z-0 opacity-30 translate-y-8">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[{ v: 4000 }, { v: 3000 }, { v: 5000 }, { v: 2780 }, { v: 1890 }, { v: 6390 }, { v: 8490 }]}>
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

                    <h3 className="text-violet-100 font-medium mb-1 relative z-10 flex items-center gap-2">
                        <DollarSign size={16} />
                        إجمالي المبيعات
                    </h3>
                    <div className="text-3xl md:text-4xl font-bold mb-2 relative z-10">24,500 <span className="text-sm md:text-2xl font-normal opacity-80">ل.د</span></div>
                    <div className="inline-block bg-white/20 px-2 py-1 rounded text-xs backdrop-blur-sm w-fit border border-white/20 relative z-10">
                        +12% هذا الشهر
                    </div>
                </div>

                {/* 2. White Stat Card */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center h-40 hover:border-violet-200 hover:scale-[1.01] transition-all duration-200 group">
                    <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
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
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center h-40 hover:border-violet-200 hover:scale-[1.01] transition-all duration-200 group">
                    <div className="w-10 h-10 rounded-full bg-fuchsia-50 text-fuchsia-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Box size={20} />
                    </div>
                    <h3 className="text-slate-500 font-medium mb-1 text-sm">أقماع نشطة</h3>
                    <div className="text-3xl font-bold text-slate-800 mb-1">3</div>
                    <div className="text-xs text-slate-400">من أصل 10 في خطتك</div>
                </div>
            </div>

            {/* 🔥 MY WEBSITES SECTION (Replaces Quick Actions) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-8">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <Rocket size={20} className="text-violet-600" />
                        مواقعي
                    </h3>
                    <Link href="/dashboard/sites/new" className="text-sm text-violet-600 font-bold hover:underline">
                        عرض الكل
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* 1. Create New Card */}
                    {/* 1. Create New Card */}
                    <div
                        onClick={() => setIsCreateModalOpen(true)}
                        className="group flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-dashed border-slate-200 hover:border-violet-400 hover:bg-violet-50 transition-all min-h-[160px] cursor-pointer"
                    >
                        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 group-hover:bg-white group-hover:text-violet-600 flex items-center justify-center transition-colors shadow-sm">
                            <Plus size={24} />
                        </div>
                        <span className="font-bold text-slate-500 group-hover:text-violet-700">إنشاء موقع جديد</span>
                    </div>

                    {/* 2. Render User Sites */}
                    {sites.map((site) => (
                        <div key={site.id} className="relative group bg-slate-50 rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-all min-h-[160px] flex flex-col">
                            {/* Thumbnail Placeholder */}
                            <div className="h-24 bg-slate-200 w-full flex items-center justify-center overflow-hidden">
                                {site.thumbnail_url ? (
                                    <img src={site.thumbnail_url} alt={site.name} className="w-full h-full object-cover" />
                                ) : (
                                    <Box className="text-slate-300" size={32} />
                                )}
                            </div>

                            <div className="p-3 flex-1 flex flex-col justify-between">
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm truncate">{site.name}</h4>
                                    <a href={`https://${site.subdomain}.webly.ly`} target="_blank" rel="noreferrer" className="text-xs text-slate-500 hover:text-violet-600 truncate block mt-0.5 flex items-center gap-1">
                                        {site.subdomain}.webly.ly <ExternalLink size={10} />
                                    </a>
                                </div>
                                <div className="mt-3 flex justify-end gap-2">
                                    <Link href={`/editor/site/${site.id}`} className="flex-1 bg-white border border-slate-200 hover:border-violet-300 text-slate-600 hover:text-violet-600 text-xs py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors font-medium">
                                        <Edit size={12} />
                                        تعديل
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Empty State Fillers (if less than 3 sites) */}
                    {sites.length === 0 && (
                        <div className="hidden lg:flex flex-col items-center justify-center text-center p-4 opacity-50 col-span-2">
                            <div className="text-slate-300 mb-2">🚀</div>
                            <p className="text-sm text-slate-400">ابدأ ببناء موقعك الأول الآن!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Revenue Analytics Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-8">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800">تحليل الإيرادات</h3>
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-lg px-3 py-1 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500/20"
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
        </>
    );
}