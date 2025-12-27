"use client";
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { funnelService } from '@/services/funnelService';
import { getFunnelDetails, updateFunnelOffer } from '@/actions/funnel-actions';
import { Funnel } from '@/funnelTypes';
import { Save, Settings, Globe, Share2, Trash2, ArrowLeft, AlertTriangle, BadgeDollarSign } from 'lucide-react';
import { DomainTab } from '@/components/funnel-settings/DomainTab';
import { SeoTab } from '@/components/funnel-settings/SeoTab';

import { toast } from 'sonner';

export default function FunnelSettingsPage() {
    const params = useParams();
    const router = useRouter();
    const funnelId = params.id as string;

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [funnel, setFunnel] = useState<Funnel | null>(null);
    const [activeTab, setActiveTab] = useState<'general' | 'domains' | 'seo'>('general');
    const [initialName, setInitialName] = useState('');

    // Mock User Domains
    const mockUserDomains = [
        { id: 1, name: 'store.webly.ly', verified: true, isPrimary: true },
        { id: 2, name: 'my-funnel.com', verified: true },
        { id: 'd_default', name: 'yaseen.webly.ly', verified: true }
    ];

    // Local form state
    const [formData, setFormData] = useState({
        name: '',
        domain: '', // This corresponds to slug/subdomain in current model
        isArchived: false,
        // Offer Configuration
        type: 'lead',
        headline: '',
        price: 0,
        // SEO Fields (Mock mapped to metadata if backend supported it)
        seoTitle: '',
        seoDescription: '',
        ogImage: '',
    });

    useEffect(() => {
        const loadFunnel = async () => {
            if (!funnelId) return;
            try {
                // Try fetching real data first
                let data: any = await getFunnelDetails(funnelId);

                // Fallback to mock service if real data is missing (dev/test environment)
                if (!data) {
                    data = await funnelService.getFunnel(funnelId);
                }

                if (data) {
                    setFunnel(data);
                    setInitialName(data.name);
                    setFormData({
                        name: data.name,
                        domain: data.domain,
                        isArchived: data.isArchived || false,
                        type: data.type || 'lead', // Default to lead
                        headline: data.headline || '',
                        price: data.price || 0,
                        seoTitle: data.seoTitle || (data.name + ' - Official Site'),
                        seoDescription: data.seoDescription || 'Welcome to our exclusive offers.',
                        ogImage: data.ogImage || '',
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

    const handleSaveGeneral = async () => {
        if (!funnelId) return;

        if (formData.name === initialName && formData.isArchived === funnel?.isArchived) {
            toast.info('لم تقم بأي تغييرات لحفظها');
            return;
        }

        setIsSaving(true);
        try {
            await funnelService.updateFunnel(funnelId, {
                name: formData.name,
                isArchived: formData.isArchived
            });

            toast.success('تم حفظ إعدادات القمع بنجاح!');
            setInitialName(formData.name);
            setFunnel(prev => prev ? ({ ...prev, name: formData.name, isArchived: formData.isArchived }) : null);

        } catch (error) {
            console.error("Failed to save", error);
            toast.error('حدث خطأ أثناء الحفظ');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveOffer = async () => {
        if (!funnelId) return;
        setIsSaving(true);
        try {
            await updateFunnelOffer(funnelId, {
                type: formData.type as 'lead' | 'sale',
                headline: formData.headline,
                price: Number(formData.price)
            });
            toast.success('تم حفظ إعدادات العرض بنجاح!');
        } catch (error) {
            console.error("Failed to save offer", error);
            toast.error('فشل حفظ إعدادات العرض');
        } finally {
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

                <div></div>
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

                            {/* Card 1: General Info */}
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
                                </div>
                                <div className="mt-6 flex justify-end">
                                    <button
                                        onClick={handleSaveGeneral}
                                        disabled={isSaving}
                                        className="bg-purple-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg hover:shadow-purple-500/25 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                                        {!isSaving && <Save size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Card 2: Offer Settings (New) */}
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                    <BadgeDollarSign size={20} className="text-purple-600" />
                                    إعدادات العرض
                                </h2>

                                <div className="space-y-6">
                                    {/* Offer Goal / Type */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-3">هدف القمع</label>
                                        <div className="flex gap-4">
                                            <label className={`flex-1 flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${formData.type === 'lead' ? 'border-purple-600 bg-purple-50 ring-1 ring-purple-600' : 'border-slate-200 hover:border-slate-300'}`}>
                                                <input
                                                    type="radio"
                                                    name="offerType"
                                                    value="lead"
                                                    checked={formData.type === 'lead'}
                                                    onChange={() => setFormData({ ...formData, type: 'lead' })}
                                                    className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                                                />
                                                <div>
                                                    <span className="block font-bold text-slate-800">جمع بيانات (Lead)</span>
                                                    <span className="text-xs text-slate-500">لإنشاء قائمة بريدية أو انتظار</span>
                                                </div>
                                            </label>

                                            <label className={`flex-1 flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${formData.type === 'sale' ? 'border-purple-600 bg-purple-50 ring-1 ring-purple-600' : 'border-slate-200 hover:border-slate-300'}`}>
                                                <input
                                                    type="radio"
                                                    name="offerType"
                                                    value="sale"
                                                    checked={formData.type === 'sale'}
                                                    onChange={() => setFormData({ ...formData, type: 'sale' })}
                                                    className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                                                />
                                                <div>
                                                    <span className="block font-bold text-slate-800">مبيعات (Sale)</span>
                                                    <span className="text-xs text-slate-500">لبيع منتجات أو خدمات مباشرة</span>
                                                </div>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Headline */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">عنوان العرض (Headline)</label>
                                        <input
                                            type="text"
                                            value={formData.headline}
                                            onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                                            placeholder="مثال: انضم للقائمة وانتظر العروض"
                                        />
                                        <p className="text-xs text-slate-400 mt-1">هذا العنوان سيظهر أعلى نموذج التسجيل.</p>
                                    </div>

                                    {/* Price (Conditional) */}
                                    {formData.type === 'sale' && (
                                        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                                            <label className="block text-sm font-medium text-slate-700 mb-2">سعر المنتج (د.ل)</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={formData.price}
                                                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none pl-12"
                                                    placeholder="0.00"
                                                    min="0"
                                                />
                                                <span className="absolute left-4 top-3.5 text-slate-400 font-bold">LYD</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 flex justify-end">
                                    <button
                                        onClick={handleSaveOffer}
                                        disabled={isSaving}
                                        className="bg-slate-800 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-900 transition-all shadow-lg flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {isSaving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
                                        {!isSaving && <Save size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Card 3: Danger Zone */}
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                                <h2 className="text-xl font-bold mb-6 text-red-600 flex items-center gap-2">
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
                        <DomainTab
                            availableDomains={mockUserDomains}
                            currentDomain={formData.domain || 'webly.ly'}
                            currentPath="/offer"
                            onSave={async (fullUrl, domain, path) => {
                                // Logic to update state and call service
                                setFormData(prev => ({ ...prev, domain: fullUrl }));
                                await funnelService.updateFunnel(funnelId, { domain: fullUrl });
                            }}
                        />
                    )}

                    {/* SEO & Social */}
                    {activeTab === 'seo' && (
                        <SeoTab
                            initialData={{
                                seoTitle: formData.seoTitle,
                                seoDescription: formData.seoDescription,
                                headCode: funnel.headCode || '',
                                bodyCode: funnel.bodyCode || '',
                                domain: formData.domain || 'mysite.webly.ly',
                                slug: formData.name.toLowerCase().replace(/\s+/g, '-')
                            }}
                            onSave={async (seoData) => {
                                // Update local state for consistency (optional)
                                setFormData(prev => ({
                                    ...prev,
                                    seoTitle: seoData.seoTitle,
                                    seoDescription: seoData.seoDescription
                                }));

                                // Save to backend
                                await funnelService.updateFunnel(funnelId, {
                                    seoTitle: seoData.seoTitle,
                                    seoDescription: seoData.seoDescription,
                                    headCode: seoData.headCode,
                                    bodyCode: seoData.bodyCode
                                });
                            }}
                        />
                    )}

                </div>
            </div>
        </div>
    );
}
