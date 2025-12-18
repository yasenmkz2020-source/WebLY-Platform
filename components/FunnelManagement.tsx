import React, { useState, useEffect } from 'react';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import {
    Settings, Play, Copy, Archive, Trash2, ArrowLeft, Plus,
    FileText, ShoppingCart, CreditCard, Heart, Zap, HelpCircle,
    MoreVertical, CheckCircle, Clock, ExternalLink, ChevronRight,
    Users, BarChart3, TrendingUp, DollarSign, Loader2, X, AlertTriangle, User, Edit
} from 'lucide-react';
import { Funnel } from '../funnelTypes';
import { FunnelPage } from '../types';
import { funnelService } from '../services/funnelService';

interface FunnelManagementProps {
    funnel: Funnel;
    onBack: () => void;
    onEditPage: (funnel: any, pageId: string) => void;
}

export const FunnelManagement: React.FC<FunnelManagementProps> = ({ funnel: initialFunnel, onBack, onEditPage }) => {
    // Core State
    const [funnel, setFunnel] = useState(initialFunnel);
    const [pages, setPages] = useState<FunnelPage[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Tab Data State
    const [activeTab, setActiveTab] = useState('configuration');
    const [stats, setStats] = useState<any>(null);
    const [leads, setLeads] = useState<any[]>([]);
    const [sales, setSales] = useState<any[]>([]);

    // Form State
    const [funnelName, setFunnelName] = useState(funnel.name);
    const [isPublished, setIsPublished] = useState(funnel.status === 'active');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Load Initial Data (Pages)
    useEffect(() => {
        loadPages();
    }, [funnel.id]);

    const loadPages = async () => {
        try {
            const data = await funnelService.getFunnelPages(funnel.id);
            setPages(data);
        } catch (error) {
            console.error("Failed to load pages", error);
        } finally {
            setLoading(false);
        }
    };

    // Load Tab Data
    useEffect(() => {
        const loadTabData = async () => {
            if (activeTab === 'stats' && !stats) {
                const data = await funnelService.getFunnelStats(funnel.id);
                setStats(data);
            } else if (activeTab === 'leads' && leads.length === 0) {
                const data = await funnelService.getLeads(funnel.id);
                setLeads(data);
            } else if (activeTab === 'sales' && sales.length === 0) {
                const data = await funnelService.getSales(funnel.id);
                setSales(data);
            }
        };
        loadTabData();
    }, [activeTab, funnel.id]);

    // Actions
    const handleReorder = (newOrder: FunnelPage[]) => {
        setPages(newOrder); // Optimistic update
        // Debounce or immediate save? Prompt says "immediate".
        // In a real app we might want to wait a bit but here we just call it.
        // We'll trust the optimistic UI and sync silently.
        funnelService.reorderPages(funnel.id, newOrder.map(p => p.id));
    };

    const handleUpdateName = async () => {
        if (funnelName !== funnel.name) {
            setSaving(true);
            await funnelService.updateFunnel(funnel.id, { name: funnelName });
            setFunnel({ ...funnel, name: funnelName });
            setSaving(false);
        }
    };

    const handleTogglePublish = async () => {
        const newStatus = !isPublished ? 'active' : 'inactive';
        setIsPublished(!isPublished); // Optimistic
        await funnelService.updateFunnelStatus(funnel.id, newStatus);
        setFunnel({ ...funnel, status: newStatus });
    };

    const handleAddStep = async (type: any) => {
        setIsAddModalOpen(false);
        setLoading(true);
        try {
            const newPage = await funnelService.addFunnelPage(funnel.id, type, 'صفحة جديدة');
            setPages([...pages, newPage]);
            // Navigate to editor? For now, we just add it to the list as per "logic" request, 
            // but effectively opening the editor would be `window.open` or a navigation callback.
            // We'll mimic selection.
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleDuplicate = async () => {
        if (confirm("هل تريد نسخ هذا القمع؟")) {
            setLoading(true);
            await funnelService.duplicateFunnel(funnel.id);
            alert("تم نسخ القمع بنجاح!");
            onBack(); // Go back to list to see it
        }
    };

    const handleDelete = async () => {
        if (confirm("هل أنت متأكد من حذف القمع نهائياً؟")) {
            setLoading(true);
            await funnelService.deleteFunnel(funnel.id);
            onBack();
        }
    };

    const handleArchive = async () => {
        if (confirm("هل تريد أرشفة القمع؟")) {
            await funnelService.updateFunnel(funnel.id, { isArchived: true } as any);
            onBack();
        }
    };

    const handleSaveAll = async () => {
        setSaving(true);
        await handleUpdateName();
        // Any other batch saves
        setSaving(false);
        alert("تم حفظ التغييرات بنجاح!");
    };


    // UI Helpers
    const getStepIcon = (type: string) => {
        if (type.includes('landing')) return <FileText size={18} />;
        if (type.includes('sales') || type.includes('upsell')) return <ShoppingCart size={18} />;
        if (type.includes('checkout')) return <CreditCard size={18} />;
        if (type.includes('thank')) return <Heart size={18} />;
        return <Zap size={18} />;
    };

    const getPageTypeLabel = (type: string) => {
        const map: { [key: string]: string } = {
            'landing': 'صفحة الهبوط',
            'landing_page': 'صفحة الهبوط',
            'sales': 'صفحة المبيعات',
            'sales_page': 'صفحة المبيعات',
            'checkout': 'صفحة الدفع',
            'checkout_page': 'صفحة الدفع',
            'thankyou': 'صفحة الشكر',
            'thank_you_page': 'صفحة الشكر',
            'upsell': 'صفحة العرض الإضافي',
            'upsell_page': 'صفحة العرض الإضافي',
            'quiz': 'صفحة الاستبيان',
            'quiz_page': 'صفحة الاستبيان',
            'webinar': 'صفحة ويبينار'
        };
        return map[type] || type;
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 flex flex-col font-[Cairo]" dir="rtl">

            {/* Header */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500">
                        <ArrowLeft size={20} className="rotate-180" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1">
                            <span>قمع مبيعات</span>
                            <ChevronRight size={14} className="rotate-180" />
                            <span className="font-bold text-gray-900 dark:text-white">{funnel.name}</span>
                        </div>
                        <h1 className="text-xl font-bold flex items-center gap-2">
                            إدارة القمع
                            {saving && <span className="text-xs font-normal text-gray-400 flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> جاري الحفظ...</span>}
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => window.open(`https://${funnel.domain}`, '_blank')}
                        className="flex items-center gap-2 px-4 py-2 border border-violet-200 text-violet-600 hover:bg-violet-50 rounded-lg text-sm font-bold transition-colors"
                    >
                        <ExternalLink size={16} /> معاينة
                    </button>

                    <div className="relative group">
                        {/* Simple Mock Dropdown for demo */}
                        <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg text-sm font-bold transition-colors">
                            <Settings size={16} /> خيارات
                        </button>
                        <div className="absolute top-full left-0 w-48 bg-white dark:bg-gray-800 shadow-xl rounded-xl border border-gray-100 dark:border-gray-700 hidden group-hover:block p-1 z-50">
                            <button onClick={handleDuplicate} className="w-full text-right px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg text-sm flex items-center gap-2"><Copy size={14} /> نسخ القمع</button>
                            <button onClick={handleArchive} className="w-full text-right px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg text-sm flex items-center gap-2"><Archive size={14} /> أرشفة</button>
                            <hr className="my-1 border-gray-100 dark:border-gray-700" />
                            <button onClick={handleDelete} className="w-full text-right px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/10 text-red-500 rounded-lg text-sm flex items-center gap-2"><Trash2 size={14} /> حذف</button>
                        </div>
                    </div>

                    <button
                        onClick={handleSaveAll}
                        className="flex items-center gap-2 px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-bold shadow-lg transition-colors"
                    >
                        <CheckCircle size={16} /> حفظ الكل
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col md:flex-row h-[calc(100vh-80px)] overflow-hidden">

                {/* Left Column: Funnel Steps */}
                <div className="w-full md:w-[320px] bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full z-10">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                        <h3 className="font-bold text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <Zap size={16} className="text-violet-500" /> خطوات القمع
                        </h3>
                        <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded text-gray-500">{pages.length}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3 relative">
                        <div className="absolute top-6 bottom-6 right-[34px] w-0.5 bg-gray-200 dark:bg-gray-700 z-0"></div>

                        {loading ? (
                            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gray-400" /></div>
                        ) : (
                            <Reorder.Group axis="y" values={pages} onReorder={handleReorder} className="space-y-3 relative z-10">
                                {pages.map((page) => (
                                    <Reorder.Item key={page.id} value={page}>
                                        <div className="group bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl p-3 shadow-sm hover:shadow-md hover:border-violet-300 transition-all cursor-move relative flex items-center gap-3">

                                            {/* Status Dot */}
                                            <div className={`w-3 h-3 rounded-full shrink-0 ${isPublished ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-gray-300'}`} />

                                            {/* Icon */}
                                            <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 group-hover:text-violet-600 group-hover:bg-violet-50 transition-colors">
                                                {getStepIcon(page.type)}
                                            </div>

                                            {/* Text */}
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-sm truncate text-gray-900 dark:text-white">{page.name}</h4>
                                                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{getPageTypeLabel(page.type)}</p>
                                            </div>

                                            <div className="flex items-center gap-2 pl-2">
                                                <button
                                                    onClick={() => onEditPage({ ...funnel, pages }, page.id)}
                                                    className="p-2 hover:bg-violet-100 rounded-lg text-gray-400 hover:text-violet-600 transition-colors"
                                                    title="تعديل الصفحة"
                                                    aria-label="تعديل الصفحة"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <MoreVertical size={16} className="text-gray-300 cursor-grab" />
                                            </div>
                                        </div>
                                    </Reorder.Item>
                                ))}
                            </Reorder.Group>
                        )}

                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-gray-400 font-bold text-sm hover:border-violet-500 hover:text-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-all flex items-center justify-center gap-2 mt-4 relative z-10"
                        >
                            <Plus size={18} /> إضافة خطوة جديدة
                        </button>
                    </div>
                </div>

                {/* Right Column: Settings & Config */}
                <div className="flex-1 flex flex-col h-full bg-gray-50 dark:bg-gray-900 overflow-hidden">

                    {/* Tabs */}
                    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6">
                        <div className="flex gap-6 overflow-x-auto hide-scrollbar">
                            {[
                                { id: 'configuration', label: 'الإعدادات العامة', icon: Settings },
                                { id: 'automation', label: 'القواعد الآلية', icon: Zap },
                                { id: 'abtest', label: 'اختبار أ/ب', icon: HelpCircle },
                                { id: 'stats', label: 'الإحصائيات', icon: BarChart3 },
                                { id: 'leads', label: 'العملاء المتوقعين', icon: Users },
                                { id: 'sales', label: 'المبيعات', icon: DollarSign },
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 py-4 text-sm font-bold border-b-2 transition-colors whitespace-nowrap
                                        ${activeTab === tab.id ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500 hover:text-gray-700'}
                                    `}
                                >
                                    <tab.icon size={16} />
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tab Content */}
                    <div className="flex-1 overflow-y-auto p-8">

                        {/* 1. CONFIGURATION */}
                        {activeTab === 'configuration' && (
                            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">اسم القمع <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                value={funnelName}
                                                onChange={(e) => setFunnelName(e.target.value)}
                                                onBlur={handleUpdateName}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500 outline-none"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">مسار النطاق (URL)</label>
                                            <div className="flex gap-2">
                                                <div className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-500 dir-ltr flex items-center justify-between">
                                                    <span>https://{funnel.domain}</span>
                                                </div>
                                                <button onClick={() => alert("سيتم فتح نافذة تغيير النطاق")} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors">تغيير</button>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-violet-50 dark:bg-violet-900/10 rounded-xl border border-violet-100 dark:border-violet-900/30">
                                            <div>
                                                <h4 className="font-bold text-gray-900 dark:text-white">حالة القمع: {isPublished ? 'نشط' : 'مسودة'}</h4>
                                            </div>
                                            <div
                                                onClick={handleTogglePublish}
                                                className={`w-14 h-8 rounded-full p-1 cursor-pointer transition-colors ${isPublished ? 'bg-green-500' : 'bg-gray-300'}`}
                                            >
                                                <motion.div
                                                    layout
                                                    className="w-6 h-6 bg-white rounded-full shadow-sm"
                                                    animate={{ x: isPublished ? -24 : 0 }}
                                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 4. STATS */}
                        {activeTab === 'stats' && (
                            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                {stats ? (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                            {[
                                                { label: 'الزيارات', val: stats.visits, icon: Users, color: 'blue' },
                                                { label: 'التسجيلات', val: stats.leads, icon: User, color: 'violet' },
                                                { label: 'المبيعات', val: stats.sales, icon: ShoppingCart, color: 'green' },
                                                { label: 'متوسط الطلب', val: stats.aov + ' ' + funnel.currency, icon: DollarSign, color: 'amber' },
                                            ].map((item, i) => (
                                                <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div className={`p-3 bg-${item.color}-50 text-${item.color}-600 rounded-xl`}><item.icon size={20} /></div>
                                                    </div>
                                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{item.val}</h3>
                                                    <p className="text-gray-500 text-xs">{item.label}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="text-center">
                                            <button className="text-violet-600 font-bold hover:underline">عرض التقرير الكامل &larr;</button>
                                        </div>
                                    </>
                                ) : <div className="p-10 text-center"><Loader2 className="animate-spin inline" /></div>}
                            </div>
                        )}

                        {/* 5. LEADS */}
                        {activeTab === 'leads' && (
                            <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden animate-in fade-in">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-gray-900 text-xs font-bold text-gray-500">
                                        <tr>
                                            <th className="p-4 text-right">الاسم</th>
                                            <th className="p-4 text-right">البريد الإلكتروني</th>
                                            <th className="p-4 text-left">التاريخ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                                        {leads.map((l: any, i: number) => (
                                            <tr key={i}>
                                                <td className="p-4 font-bold">{l.name}</td>
                                                <td className="p-4 text-gray-500">{l.email}</td>
                                                <td className="p-4 text-left text-gray-400 dir-ltr">{l.date}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* 6. SALES */}
                        {activeTab === 'sales' && (
                            <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden animate-in fade-in">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-gray-900 text-xs font-bold text-gray-500">
                                        <tr>
                                            <th className="p-4 text-right">المعرف</th>
                                            <th className="p-4 text-center">القيمة</th>
                                            <th className="p-4 text-center">الحالة</th>
                                            <th className="p-4 text-left">التاريخ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                                        {sales.map((s: any, i: number) => (
                                            <tr key={i}>
                                                <td className="p-4 font-mono text-gray-500">{s.id}</td>
                                                <td className="p-4 text-center font-bold">{s.value} LYD</td>
                                                <td className="p-4 text-center">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${s.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                        {s.status}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-left text-gray-400 dir-ltr">{s.date}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* 3. A/B TEST (MOCK) */}
                        {activeTab === 'abtest' && (
                            <div className="flex flex-col items-center justify-center p-20 text-center">
                                <div className="w-16 h-16 bg-violet-50 text-violet-600 rounded-full flex items-center justify-center mb-6"><HelpCircle size={32} /></div>
                                <h3 className="font-bold text-xl mb-2">اختبارات A/B</h3>
                                <p className="text-gray-500 mb-6 max-w-sm">قم بتحسين معدل التحويل عن طريق اختبار نسخ مختلفة من صفحاتك.</p>
                                <button className="px-6 py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700">+ بدء اختبار جديد</button>
                            </div>
                        )}

                        {/* 2. AUTOMATION (MOCK) */}
                        {activeTab === 'automation' && (
                            <div className="flex flex-col items-center justify-center p-20 text-center">
                                <div className="w-16 h-16 bg-yellow-50 text-yellow-600 rounded-full flex items-center justify-center mb-6"><Zap size={32} /></div>
                                <h3 className="font-bold text-xl mb-2">القواعد الآلية</h3>
                                <p className="text-gray-500 mb-6 max-w-sm">قم بتشغيل إجراءات تلقائية عند حدوث أحداث معينة (مثل زيارة صفحة، شراء منتج).</p>
                                <button className="px-6 py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700">+ إضافة قاعدة جديدة</button>
                            </div>
                        )}

                    </div>
                </div>
            </div>

            {/* Add Step Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAddModalOpen(false)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-2xl relative z-10 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                                <h3 className="font-bold text-lg">إضافة خطوة جديدة</h3>
                                <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"><X size={20} /></button>
                            </div>
                            <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                                {[
                                    { id: 'landing', label: 'صفحة مقصودة', icon: FileText },
                                    { id: 'sales', label: 'صفحة مبيعات', icon: ShoppingCart },
                                    { id: 'checkout', label: 'صفحة دفع', icon: CreditCard },
                                    { id: 'thankyou', label: 'صفحة شكر', icon: Heart },
                                    { id: 'upsell', label: 'One Click Upsell', icon: TrendingUp },
                                    { id: 'webinar', label: 'صفحة ويبينار', icon: Play },
                                ].map((type) => (
                                    <button
                                        key={type.id}
                                        onClick={() => handleAddStep(type.id)}
                                        className="flex flex-col items-center justify-center p-6 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-all gap-2 group"
                                    >
                                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 group-hover:bg-white rounded-full flex items-center justify-center text-gray-500 group-hover:text-violet-600">
                                            <type.icon size={20} />
                                        </div>
                                        <span className="font-bold text-sm">{type.label}</span>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
};
