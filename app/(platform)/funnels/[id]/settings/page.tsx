"use client";
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { funnelService } from '@/services/funnelService';
import { Funnel } from '@/funnelTypes';
import { Save, Settings, Globe, Share2, Trash2, Archive, ArrowLeft, Info, CheckCircle, AlertTriangle } from 'lucide-react';

export default function FunnelSettingsPage() {
    const params = useParams();
    const router = useRouter();
    const funnelId = params.id as string;

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [funnel, setFunnel] = useState<Funnel | null>(null);
    const [activeTab, setActiveTab] = useState<'general' | 'domains' | 'seo'>('general');

    // Local form state
    const [formData, setFormData] = useState({
        name: '',
        domain: '', // This corresponds to slug/subdomain in current model
        isArchived: false,
        // SEO Fields (Mock mapped to metadata if backend supported it)
        seoTitle: '',
        seoDescription: '',
        ogImage: '',
        // Custom Domain
        customDomain: ''
    });

    useEffect(() => {
        const loadFunnel = async () => {
            if (!funnelId) return;
            try {
                const data = await funnelService.getFunnel(funnelId);
                if (data) {
                    setFunnel(data);
                    setFormData({
                        name: data.name,
                        domain: data.domain,
                        isArchived: data.isArchived || false,
                        seoTitle: data.name + ' - Official Site', // Default mock
                        seoDescription: 'Welcome to our exclusive offers.',
                        ogImage: '',
                        customDomain: ''
                    });
                }
            } catch (error) {
                console.error("Failed to load funnel", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadFunnel();
    }, [funnelId]);

    const handleSave = async () => {
        if (!funnelId) return;
        setIsSaving(true);
        try {
            await funnelService.updateFunnel(funnelId, {
                name: formData.name,
                domain: formData.domain,
                isArchived: formData.isArchived
            });
            // Show success feedback (mock)
            setTimeout(() => setIsSaving(false), 500);
        } catch (error) {
            console.error("Failed to save", error);
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="p-8 flex items-center justify-center text-slate-500">جاري التحميل...</div>;
    }

    if (!funnel) {
        return <div className="p-8 text-center text-red-500">القمع غير موجود</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 p-8 dir-rtl text-right" dir="rtl">
            {/* Header */}
            <div className="max-w-5xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-slate-500 mb-1 text-sm">
                        <button onClick={() => router.push(`/funnels/${funnelId}/editor`)} className="hover:text-slate-800 flex items-center gap-1">
                            <ArrowLeft size={14} />
                            العودة للمحرر
                        </button>
                        <span>/</span>
                        <span>إعدادات القمع</span>
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900">{formData.name}</h1>
                </div>

                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg hover:shadow-purple-500/20 disabled:opacity-70"
                >
                    {isSaving ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-b-white rounded-full animate-spin" />
                            جاري الحفظ...
                        </>
                    ) : (
                        <>
                            <Save size={18} />
                            حفظ التغييرات
                        </>
                    )}
                </button>
            </div>

            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <nav className="flex flex-col p-2 space-y-1">
                            <button
                                onClick={() => setActiveTab('general')}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-sm ${activeTab === 'general' ? 'bg-purple-50 text-purple-700' : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                <Settings size={18} />
                                عام
                            </button>
                            <button
                                onClick={() => setActiveTab('domains')}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-sm ${activeTab === 'domains' ? 'bg-purple-50 text-purple-700' : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                <Globe size={18} />
                                النطاقات
                            </button>
                            <button
                                onClick={() => setActiveTab('seo')}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-sm ${activeTab === 'seo' ? 'bg-purple-50 text-purple-700' : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                <Share2 size={18} />
                                SEO & التواصل
                            </button>
                        </nav>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="lg:col-span-3 space-y-6">

                    {/* General Settings */}
                    {activeTab === 'general' && (
                        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                    <Settings size={20} className="text-purple-600" />
                                    الإعدادات العامة
                                </h2>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">اسم القمع</label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                                            placeholder="اسم القمع"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">رابط القمع (Slug)</label>
                                        <div className="flex border border-slate-200 rounded-xl overflow-hidden focus-within:border-purple-500 transition-all">
                                            <div className="bg-slate-50 px-4 py-3 text-slate-500 border-l border-slate-200 dir-ltr">
                                                mysite.webly.ly/
                                            </div>
                                            <input
                                                type="text"
                                                value={formData.domain.split('.')[0] || formData.domain}
                                                // Simplified Mock logic for display, assume domain stores full or part
                                                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                                                className="flex-1 px-4 py-3 outline-none text-left dir-ltr"
                                                placeholder="offer-page"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                                <h2 className="text-xl font-bold text-slate-800 mb-6 text-red-600 flex items-center gap-2">
                                    <AlertTriangle size={20} />
                                    منطقة الخطر
                                </h2>
                                <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100 mb-4">
                                    <div>
                                        <h4 className="font-bold text-red-900">أرشفة القمع</h4>
                                        <p className="text-sm text-red-700">سيتم إخفاء القمع من لوحة التحكم ولن يكون متاحاً للزوار.</p>
                                    </div>
                                    <button
                                        onClick={() => setFormData({ ...formData, isArchived: !formData.isArchived })}
                                        className={`px-4 py-2 rounded-lg font-bold transition-colors ${formData.isArchived ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-white border border-red-200 text-red-600 hover:bg-red-50'}`}
                                    >
                                        {formData.isArchived ? 'إلغاء الأرشفة' : 'أرشفة'}
                                    </button>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                                    <div>
                                        <h4 className="font-bold text-red-900">حذف القمع نهائياً</h4>
                                        <p className="text-sm text-red-700">هذا الإجراء لا يمكن التراجع عنه.</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            if (confirm('هل أنت متأكد من حذف هذا القمع؟')) {
                                                // Call delete service
                                                funnelService.deleteFunnel(funnelId).then(() => router.push('/dashboard'));
                                            }
                                        }}
                                        className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-600 hover:text-white transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Domains Settings */}
                    {activeTab === 'domains' && (
                        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                    <Globe size={20} className="text-purple-600" />
                                    ربط نطاق مخصص
                                </h2>

                                <div className="mb-6 p-4 bg-blue-50 text-blue-800 rounded-xl border border-blue-100 flex items-start gap-3">
                                    <Info className="shrink-0 mt-0.5" size={20} />
                                    <p className="text-sm">
                                        لربط نطاقك الخاص (مثل example.com)، يجب عليك إضافة سجل
                                        <strong> CNAME </strong>
                                        يشير إلى
                                        <code className="bg-white px-2 py-0.5 rounded mx-1 text-blue-600 font-mono">cname.webly.ly</code>
                                        في إعدادات مزود النطاق الخاص بك.
                                    </p>
                                </div>

                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={formData.customDomain}
                                        onChange={(e) => setFormData({ ...formData, customDomain: e.target.value })}
                                        className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none text-left dir-ltr"
                                        placeholder="www.example.com"
                                    />
                                    <button className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors">
                                        تحقق وربط
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SEO & Social */}
                    {activeTab === 'seo' && (
                        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                    <Share2 size={20} className="text-purple-600" />
                                    تحسين محركات البحث والنشر
                                </h2>

                                <div className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">عنوان الصفحة (Meta Title)</label>
                                        <input
                                            type="text"
                                            value={formData.seoTitle}
                                            onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                                            placeholder="أدخل عنواناً جذاباً يظهر في جوجل"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">وصف الصفحة (Meta Description)</label>
                                        <textarea
                                            value={formData.seoDescription}
                                            onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none min-h-[100px] resize-none"
                                            placeholder="وصف مختصر يظهر تحت العنوان في نتائج البحث"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">صورة المشاركة (OG Image)</label>
                                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors cursor-pointer group">
                                            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400 group-hover:bg-purple-100 group-hover:text-purple-600 transition-colors">
                                                <Share2 size={24} />
                                            </div>
                                            <p className="text-slate-600 font-medium">اختر صورة لتظهر عند مشاركة الرابط</p>
                                            <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 2MB (1200x630px recommended)</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
