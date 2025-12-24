"use client";
import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import {
    Settings, Globe, Search, Code, Save, Trash2,
    Upload, AlertTriangle, CheckCircle, Lock, Monitor, Shield
} from 'lucide-react';
import { toast } from 'sonner';

export default function SiteSettingsPage() {
    const params = useParams();
    const siteId = params.siteId as string;

    const [activeTab, setActiveTab] = useState<'general' | 'domains' | 'seo' | 'code'>('general');
    const [isLoading, setIsLoading] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Mock Data
    const [settings, setSettings] = useState({
        name: 'موقعي الجديد',
        favicon: '',
        maintenanceMode: false,
        customDomain: '',
        isDomainVerified: false,
        forceHttps: false,
        redirectNonWww: false,
        seoTitle: '{{Title}} | علامتي التجارية',
        seoDescription: '',
        seoIndexing: true,
        headCode: '',
        bodyCode: ''
    });

    const handleSave = () => {
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            toast.success('تم حفظ الإعدادات بنجاح');
        }, 1000);
    };

    const handleDeleteSite = () => {
        // Implement delete logic
        toast.error('تم حذف الموقع (محاكاة)');
        setIsDeleteModalOpen(false);
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'general':
                return (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">اسم الموقع</label>
                            <input
                                type="text"
                                value={settings.name}
                                onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                                placeholder="أدخل اسم الموقع"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">أيقونة الموقع (Favicon)</label>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                                    {settings.favicon ? (
                                        <img src={settings.favicon} alt="Favicon" className="w-full h-full object-cover" />
                                    ) : (
                                        <Globe size={20} className="text-slate-400" />
                                    )}
                                </div>
                                <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2">
                                    <Upload size={16} /> رفع صورة
                                </button>
                            </div>
                            <p className="text-xs text-slate-400 mt-2">يفضل استخدام صورة مربعة بحجم 32x32px بصيغة PNG أو ICO.</p>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                            <div>
                                <h4 className="font-medium text-slate-800">وضع الصيانة</h4>
                                <p className="text-xs text-slate-500">إخفاء الموقع عن الزوار وعرض صفحة "قريباً".</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.maintenanceMode}
                                    onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                            </label>
                        </div>

                        <div className="pt-6 border-t border-slate-200 mt-8">
                            <h3 className="text-red-600 font-bold mb-2 flex items-center gap-2">
                                <AlertTriangle size={18} /> منطقة الخطر
                            </h3>
                            <p className="text-sm text-slate-500 mb-4">حذف الموقع إجراء نهائي لا يمكن التراجع عنه.</p>
                            <button
                                onClick={() => setIsDeleteModalOpen(true)}
                                className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-sm font-bold flex items-center gap-2"
                            >
                                <Trash2 size={16} /> حذف الموقع نهائياً
                            </button>
                        </div>
                    </div>
                );

            case 'domains':
                return (
                    <div className="space-y-6">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
                            <AlertTriangle size={20} className="text-blue-600 mt-0.5 shrink-0" />
                            <div>
                                <h4 className="font-bold text-blue-800 text-sm">ملاحظة هامة</h4>
                                <p className="text-xs text-blue-600 mt-1">لربط نطاقك الخاص، يجب عليك إضافة سجل CNAME في إعدادات DNS الخاصة بمزود النطاق ليوجه إلى <code>sites.webly.ly</code>.</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">ربط نطاق خاص (Custom Domain)</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Globe size={18} className="absolute top-1/2 -translate-y-1/2 right-3 text-slate-400" />
                                    <input
                                        type="text"
                                        value={settings.customDomain}
                                        onChange={(e) => setSettings({ ...settings, customDomain: e.target.value })}
                                        className="w-full p-3 pr-10 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none ltr text-left"
                                        placeholder="example.com"
                                        dir="ltr"
                                    />
                                </div>
                                <button className="px-6 bg-slate-800 text-white rounded-lg hover:bg-slate-900 font-medium">ربط</button>
                            </div>

                            {settings.customDomain && (
                                <div className="mt-2 flex items-center gap-2">
                                    <span className={`text-xs px-2 py-1 rounded font-bold ${settings.isDomainVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {settings.isDomainVerified ? 'نشط (Active)' : 'غير مؤكد (Unverified)'}
                                    </span>
                                    {!settings.isDomainVerified && <button className="text-xs text-violet-600 hover:underline">تحقق الآن</button>}
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 pt-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><Lock size={18} /></div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-700">فرض HTTPS</h4>
                                        <p className="text-xs text-slate-500">إعادة توجيه جميع الزيارات إلى اتصال آمن.</p>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.forceHttps}
                                        onChange={(e) => setSettings({ ...settings, forceHttps: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
                                </label>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><Monitor size={18} /></div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-700">تحويل لـ www</h4>
                                        <p className="text-xs text-slate-500">تحويل example.com إلى www.example.com</p>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.redirectNonWww}
                                        onChange={(e) => setSettings({ ...settings, redirectNonWww: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                );

            case 'seo':
                return (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">قالب العنوان العام (Global Title Template)</label>
                            <input
                                type="text"
                                value={settings.seoTitle}
                                onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none ltr text-left"
                                dir="ltr"
                            />
                            <p className="text-xs text-slate-400 mt-2">استخدم <code>{'{{Title}}'}</code> كمتغير لعنوان الصفحة الحالي.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">وصف الموقع (Meta Description)</label>
                            <textarea
                                rows={4}
                                value={settings.seoDescription}
                                onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none resize-none"
                                placeholder="اكتب وصفاً مختصراً وجذاباً لموقعك يظهر في نتائج البحث..."
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                            <div>
                                <h4 className="font-medium text-slate-800">فهرسة محركات البحث (Indexing)</h4>
                                <p className="text-xs text-slate-500">السماح لـ Google ومحركات البحث الأخرى بإظهار موقعك.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.seoIndexing}
                                    onChange={(e) => setSettings({ ...settings, seoIndexing: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                            </label>
                        </div>
                    </div>
                );

            case 'code':
                return (
                    <div className="space-y-6">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                            <Code size={20} className="text-yellow-600 mt-0.5 shrink-0" />
                            <div>
                                <h4 className="font-bold text-yellow-800 text-sm">للمطورين والمسوقين</h4>
                                <p className="text-xs text-yellow-600 mt-1">يمكنك هنا إضافة أكواد تتبع مثل Google Analytics, Facebook Pixel, أو أي سكريبتات مخصصة أخرى.</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2 font-mono flex items-center justify-between">
                                <span>Header Code <code>{'<head>'}</code></span>
                                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-500">Pixel, Analytics</span>
                            </label>
                            <textarea
                                rows={8}
                                value={settings.headCode}
                                onChange={(e) => setSettings({ ...settings, headCode: e.target.value })}
                                className="w-full p-3 bg-slate-900 text-blue-300 font-mono text-xs rounded-lg border border-slate-700 focus:border-violet-500 outline-none resize-none ltr"
                                placeholder="<!-- Add code here that should appear in the <head> section -->"
                                dir="ltr"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2 font-mono flex items-center justify-between">
                                <span>Body Code <code>{'<body>'}</code></span>
                                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-500">Chat Widgets, Popups</span>
                            </label>
                            <textarea
                                rows={8}
                                value={settings.bodyCode}
                                onChange={(e) => setSettings({ ...settings, bodyCode: e.target.value })}
                                className="w-full p-3 bg-slate-900 text-green-300 font-mono text-xs rounded-lg border border-slate-700 focus:border-violet-500 outline-none resize-none ltr"
                                placeholder="<!-- Add code here that should appear at the end of the <body> section -->"
                                dir="ltr"
                            />
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 font-sans text-right" dir="rtl">

            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">إعدادات الموقع</h1>
                    <p className="text-slate-500 text-sm">تحكم في هوية موقعك، نطاقاته، وظهوره على محركات البحث.</p>
                </div>
            </header>

            <div className="flex flex-col lg:flex-row gap-8 items-start">

                {/* 1. Sidebar Navigation */}
                <nav className="w-full lg:w-64 shrink-0 space-y-1">
                    <button
                        onClick={() => setActiveTab('general')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'general' ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
                    >
                        <Settings size={18} /> عام
                    </button>
                    <button
                        onClick={() => setActiveTab('domains')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'domains' ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
                    >
                        <Globe size={18} /> النطاقات
                    </button>
                    <button
                        onClick={() => setActiveTab('seo')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'seo' ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
                    >
                        <Search size={18} /> الظهور (SEO)
                    </button>
                    <button
                        onClick={() => setActiveTab('code')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'code' ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
                    >
                        <Code size={18} /> أكواد مخصصة
                    </button>
                </nav>

                {/* 2. Main Content Card */}
                <div className="flex-1 w-full bg-white rounded-2xl shadow-sm border border-slate-100 p-8 min-h-[500px] relative">

                    {renderTabContent()}

                    {/* Sticky Save Button */}
                    <div className="fixed bottom-6 left-6 z-40">
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className={`flex items-center gap-2 px-6 py-3 bg-violet-600 text-white rounded-full shadow-lg shadow-violet-300 font-bold hover:bg-violet-700 transition-all ${isLoading ? 'opacity-70 cursor-wait' : ''}`}
                        >
                            {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
                            {isLoading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                        </button>
                    </div>
                </div>

            </div>

            {/* Delete Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 text-center shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                            <AlertTriangle size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">هل أنت متأكد تماماً؟</h3>
                        <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                            هذا الإجراء سيؤدي إلى حذف الموقع <strong>"{settings.name}"</strong> وجميع صفحاته وبياناته نهائياً ولا يمكن استرجاعها.
                        </p>
                        <div className="flex items-center gap-3 justify-center">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={handleDeleteSite}
                                className="px-5 py-2.5 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 shadow-md shadow-red-200"
                            >
                                نعم، احذف الموقع
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
