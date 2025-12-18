import React, { useState, useEffect } from 'react';
import {
    Users, DollarSign, Settings, TrendingUp, CheckCircle, XCircle,
    AlertCircle, Download, ExternalLink, Copy, Search, Filter
} from 'lucide-react';
import { affiliateService } from '../services/affiliateService';
import { Affiliate, AffiliateConfig, AffiliateConversion, AffiliatePayout } from '../affiliateTypes';

export const AffiliateAdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'overview' | 'affiliates' | 'commissions' | 'payouts' | 'settings'>('overview');
    const [isLoading, setIsLoading] = useState(true);

    // Data States
    const [config, setConfig] = useState<AffiliateConfig | null>(null);
    const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
    const [conversions, setConversions] = useState<AffiliateConversion[]>([]);
    const [payouts, setPayouts] = useState<AffiliatePayout[]>([]);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isGenerated, setIsGenerated] = useState(false);
    const [generatedLink, setGeneratedLink] = useState('');

    const handleGenerateLink = (e: React.FormEvent) => {
        e.preventDefault();
        // Simulate API call to generate unique link
        setTimeout(() => {
            setGeneratedLink(`webly.ly/ref/${Math.random().toString(36).substring(7)}`);
            setIsGenerated(true);
        }, 800);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setIsGenerated(false);
        setGeneratedLink('');
    };

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const [conf, affs, convs, pays] = await Promise.all([
                    affiliateService.getConfig(),
                    affiliateService.getAffiliates(),
                    affiliateService.getConversions(),
                    affiliateService.getPayouts()
                ]);
                setConfig(conf);
                setAffiliates(affs);
                setConversions(convs);
                setPayouts(pays);
            } catch (error) {
                console.error("Failed to load affiliate data", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    const handleApproveAffiliate = async (id: string) => {
        await affiliateService.updateAffiliateStatus(id, 'active');
        setAffiliates(prev => prev.map(a => a.id === id ? { ...a, status: 'active' } : a));
    };

    const handleRejectAffiliate = async (id: string) => {
        await affiliateService.updateAffiliateStatus(id, 'rejected');
        setAffiliates(prev => prev.map(a => a.id === id ? { ...a, status: 'rejected' } : a));
    };

    const handlePayPayout = async (id: string) => {
        if (confirm('هل أنت متأكد من دفع هذا المبلغ؟')) {
            await affiliateService.processPayout(id);
            setPayouts(prev => prev.map(p => p.id === id ? { ...p, status: 'paid', paidAt: new Date().toISOString() } : p));
        }
    };

    if (isLoading) return <div className="p-10 text-center text-gray-500">جاري تحميل لوحة التحكم...</div>;

    // --- RENDERERS ---

    const renderOverview = () => {
        const totalRevenue = conversions.reduce((acc, curr) => acc + curr.saleAmount, 0);
        const totalCommissions = conversions.reduce((acc, curr) => acc + curr.commissionAmount, 0);
        const activeAffiliates = affiliates.filter(a => a.status === 'active').length;

        return (
            <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-500 dark:text-gray-400 font-medium">إجمالي المبيعات المحالة</h3>
                            <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg"><TrendingUp size={20} /></div>
                        </div>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalRevenue.toLocaleString()} LYD</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-500 dark:text-gray-400 font-medium">العمولات المستحقة</h3>
                            <div className="p-2 bg-violet-100 dark:bg-violet-900/30 text-violet-600 rounded-lg"><DollarSign size={20} /></div>
                        </div>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalCommissions.toLocaleString()} LYD</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-500 dark:text-gray-400 font-medium">المسوقين النشطين</h3>
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg"><Users size={20} /></div>
                        </div>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{activeAffiliates}</p>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">أحدث التحويلات</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-right text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                                    <th className="pb-3 font-medium">المسوق</th>
                                    <th className="pb-3 font-medium">العميل</th>
                                    <th className="pb-3 font-medium">قيمة الطلب</th>
                                    <th className="pb-3 font-medium">العمولة</th>
                                    <th className="pb-3 font-medium">الحالة</th>
                                    <th className="pb-3 font-medium">التاريخ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                {conversions.slice(0, 5).map(conv => {
                                    const affiliateName = affiliates.find(a => a.id === conv.affiliateId)?.name || 'Unknown';
                                    return (
                                        <tr key={conv.id} className="text-gray-700 dark:text-gray-300">
                                            <td className="py-3">{affiliateName}</td>
                                            <td className="py-3">{conv.customerName}</td>
                                            <td className="py-3 font-bold">{conv.saleAmount} LYD</td>
                                            <td className="py-3 text-green-600 font-bold">+{conv.commissionAmount} LYD</td>
                                            <td className="py-3">
                                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${conv.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {conv.status === 'approved' ? 'مقبول' : 'قيد المراجعة'}
                                                </span>
                                            </td>
                                            <td className="py-3">{new Date(conv.createdAt).toLocaleDateString('ar-LY')}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    const renderAffiliates = () => (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">قائمة المسوقين</h3>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300">
                        <Filter size={16} /> تصفية
                    </button>
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-violet-200 hover:bg-violet-700">
                        <ExternalLink size={16} /> دعوة مسوق
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-right text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800">
                            <th className="p-3 font-medium rounded-tr-lg">الاسم / البريد</th>
                            <th className="p-3 font-medium">كود الإحالة</th>
                            <th className="p-3 font-medium">النقرات</th>
                            <th className="p-3 font-medium">المبيعات</th>
                            <th className="p-3 font-medium">الأرباح</th>
                            <th className="p-3 font-medium">الحالة</th>
                            <th className="p-3 font-medium rounded-tl-lg">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                        {affiliates.map(aff => (
                            <tr key={aff.id} className="text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                <td className="p-3">
                                    <div className="font-bold">{aff.name}</div>
                                    <div className="text-xs text-gray-500">{aff.email}</div>
                                </td>
                                <td className="p-3"><code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-violet-600 font-bold">{aff.code}</code></td>
                                <td className="p-3">{aff.clicks}</td>
                                <td className="p-3">{aff.conversions}</td>
                                <td className="p-3 font-bold text-green-600">{aff.totalEarnings} LYD</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${aff.status === 'active' ? 'bg-green-100 text-green-700' :
                                        aff.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                        {aff.status === 'active' ? 'نشط' : aff.status === 'pending' ? 'معلق' : 'مرفوض'}
                                    </span>
                                </td>
                                <td className="p-3">
                                    {aff.status === 'pending' && (
                                        <div className="flex gap-2">
                                            <button onClick={() => handleApproveAffiliate(aff.id)} className="p-1 text-green-600 hover:bg-green-50 rounded"><CheckCircle size={18} /></button>
                                            <button onClick={() => handleRejectAffiliate(aff.id)} className="p-1 text-red-600 hover:bg-red-50 rounded"><XCircle size={18} /></button>
                                        </div>
                                    )}
                                    {aff.status === 'active' && (
                                        <button className="text-gray-400 hover:text-gray-600 underline text-xs">التفاصيل</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderPayouts = () => (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">طلبات السحب</h3>
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50">
                    <Download size={16} /> تصدير CSV
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-right text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                            <th className="pb-3 font-medium">رقم الطلب</th>
                            <th className="pb-3 font-medium">المسوق</th>
                            <th className="pb-3 font-medium">المبلغ</th>
                            <th className="pb-3 font-medium">تاريخ الطلب</th>
                            <th className="pb-3 font-medium">الحالة</th>
                            <th className="pb-3 font-medium">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                        {payouts.map(pay => (
                            <tr key={pay.id} className="text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                <td className="py-3 font-mono text-gray-500">#{pay.id}</td>
                                <td className="py-3 font-bold">{pay.affiliateName}</td>
                                <td className="py-3 text-lg font-bold">{pay.amount} LYD</td>
                                <td className="py-3">{new Date(pay.requestedAt).toLocaleDateString('ar-LY')}</td>
                                <td className="py-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${pay.status === 'paid' ? 'bg-green-100 text-green-700' :
                                        pay.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                        {pay.status === 'paid' ? 'تم الدفع' : pay.status === 'pending' ? 'معلق' : 'فشل'}
                                    </span>
                                    {pay.status === 'paid' && <div className="text-[10px] text-gray-400 mt-1">{pay.paidAt}</div>}
                                </td>
                                <td className="py-3">
                                    {pay.status === 'pending' && (
                                        <button
                                            onClick={() => handlePayPayout(pay.id)}
                                            className="px-3 py-1 bg-violet-600 text-white rounded-lg text-xs font-bold hover:bg-violet-700"
                                        >
                                            تأكيد الدفع
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderSettings = () => (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 max-w-2xl">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">إعدادات برنامج التسويق بالعمولة</h3>

            <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-white">تفعيل البرنامج</h4>
                        <p className="text-sm text-gray-500">السماح للمسوقين بالتسجيل والترويج لمنتجاتك.</p>
                    </div>
                    <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out bg-violet-600 rounded-full cursor-pointer">
                        <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform transform translate-x-0"></span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">نوع العمولة</label>
                        <select className="w-full px-4 py-2 border rounded-xl bg-white dark:bg-gray-800 dark:border-gray-600">
                            <option value="percentage">نسبة مئوية (%)</option>
                            <option value="fixed">مبلغ ثابت (LYD)</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">قيمة العمولة</label>
                        <input type="number" defaultValue={10} className="w-full px-4 py-2 border rounded-xl bg-white dark:bg-gray-800 dark:border-gray-600" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">مدة ملف تعريف الارتباط (أيام)</label>
                        <input type="number" defaultValue={30} className="w-full px-4 py-2 border rounded-xl bg-white dark:bg-gray-800 dark:border-gray-600" />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">الحد الأدنى للسحب</label>
                        <input type="number" defaultValue={50} className="w-full px-4 py-2 border rounded-xl bg-white dark:bg-gray-800 dark:border-gray-600" />
                    </div>
                </div>

                <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
                    <button className="px-6 py-2 bg-violet-600 text-white rounded-lg font-bold hover:bg-violet-700 flex items-center gap-2">
                        <CheckCircle size={18} /> حفظ الإعدادات
                    </button>
                </div>
            </div>
        </div>
    );


    return (
        <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-6 md:p-10 font-[Cairo] overflow-y-auto" dir="rtl">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">إدارة المسوقين</h2>

            {/* Tabs */}
            <div className="flex gap-1 bg-white dark:bg-gray-800 p-1 rounded-xl w-fit mb-8 border border-gray-100 dark:border-gray-700">
                {[
                    { id: 'overview', label: 'نظرة عامة', icon: <TrendingUp size={18} /> },
                    { id: 'affiliates', label: 'المسوقين', icon: <Users size={18} /> },
                    { id: 'payouts', label: 'المدفوعات', icon: <DollarSign size={18} /> },
                    { id: 'settings', label: 'الإعدادات', icon: <Settings size={18} /> },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === tab.id
                            ? 'bg-violet-600 text-white shadow-md'
                            : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900'
                            }`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'affiliates' && renderAffiliates()}
            {activeTab === 'payouts' && renderPayouts()}
            {activeTab === 'settings' && renderSettings()}

            {/* Add Affiliate Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200 relative rtl" dir="rtl">
                        <button onClick={handleCloseModal} className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                            <XCircle size={24} />
                        </button>

                        <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">إضافة مسوق جديد</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">قم بإضافة مسوق جديد لتوليد رابط إحالة خاص به تلقائياً.</p>

                        {!isGenerated ? (
                            <form onSubmit={handleGenerateLink} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الاسم الكامل</label>
                                    <input required type="text" placeholder="مثال: أحمد محمد" className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-purple-600 outline-none transition-all dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">البريد الإلكتروني</label>
                                    <input required type="email" placeholder="ahmed@example.com" className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-purple-600 outline-none transition-all dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">نسبة العمولة</label>
                                    <div className="relative">
                                        <input required type="number" placeholder="20" className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-purple-600 outline-none transition-all pl-8 dark:text-white" />
                                        <span className="absolute left-4 top-3.5 text-gray-400 font-bold">%</span>
                                    </div>
                                </div>
                                <button type="submit" className="w-full py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700 shadow-lg shadow-purple-200 transition-all mt-2">
                                    توليد رابط فريد
                                </button>
                            </form>
                        ) : (
                            <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle size={32} strokeWidth={3} />
                                </div>
                                <h3 className="font-bold text-gray-800 dark:text-white text-lg mb-2">تم إنشاء الحساب بنجاح!</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">يمكن للمسوق الآن البدء في الترويج باستخدام الرابط التالي:</p>

                                <div className="bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl p-4 flex items-center justify-between mb-6 group cursor-pointer hover:border-purple-300 transition-colors" dir="ltr">
                                    <span className="font-mono text-violet-600 font-bold">{generatedLink}</span>
                                    <Copy size={18} className="text-gray-400 group-hover:text-violet-600 transition-colors" />
                                </div>

                                <button onClick={handleCloseModal} className="w-full py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                                    إغلاق
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
