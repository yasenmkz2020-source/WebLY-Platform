"use client";
import React, { useState } from 'react';
import { User, Globe, CreditCard, Plus, CheckCircle, ArrowLeft } from 'lucide-react';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('profile');
    const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);

    const handleUpgrade = () => {
        alert("جاري تحويلك إلى بوابة الدفع الآمنة...");
        // Simulate payment redirect
    };

    return (
        <div className="max-w-5xl mx-auto rtl" dir="rtl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800 mb-2">إعدادات الحساب</h1>
                <p className="text-slate-500">قم بإدارة ملفك الشخصي، النطاقات، وخطة الاشتراك الخاصة بك.</p>
            </div>

            {/* Tabs Navigation */}
            <div className="flex gap-8 border-b border-slate-200 mb-8">
                {[
                    { id: 'profile', label: 'الملف الشخصي', icon: User },
                    { id: 'domains', label: 'النطاقات', icon: Globe },
                    { id: 'billing', label: 'خطة الاشتراك', icon: CreditCard },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === tab.id
                            ? 'border-purple-600 text-purple-600'
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">

                {/* PROFILE TAB */}
                {activeTab === 'profile' && (
                    <div className="max-w-xl space-y-6">
                        <div className="flex items-center gap-6 mb-8">
                            <div className="w-20 h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-2xl font-bold border-4 border-white shadow-md">
                                YA
                            </div>
                            <button className="text-sm font-bold text-purple-600 hover:underline">تغيير الصورة</button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">الاسم الكامل</label>
                                <input type="text" defaultValue="Yasin" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">البريد الإلكتروني</label>
                                <input type="email" defaultValue="yasin@example.com" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed" disabled />
                            </div>
                        </div>
                        <button className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all">حفظ التغييرات</button>
                    </div>
                )}

                {/* DOMAINS TAB */}
                {activeTab === 'domains' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="font-bold text-slate-800">النطاقات المربوطة</h3>
                                <p className="text-sm text-slate-500">استخدم نطاقاتك الخاصة لتعزيز علامتك التجارية.</p>
                            </div>
                            <button
                                onClick={() => setIsDomainModalOpen(true)}
                                className="flex items-center gap-2 text-purple-600 font-bold hover:bg-purple-50 px-4 py-2 rounded-lg transition-all"
                            >
                                <Plus size={18} />
                                <span>ربط نطاق جديد</span>
                            </button>
                        </div>
                        <div className="space-y-3">
                            {['my-funnel.com', 'store.webly.ly'].map((domain) => (
                                <div key={domain} className="flex justify-between items-center p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-green-500" />
                                        <span className="font-medium text-slate-700">{domain}</span>
                                    </div>
                                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold">نشط</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* BILLING TAB */}
                {activeTab === 'billing' && (
                    <div className="space-y-8">
                        <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 flex justify-between items-center">
                            <div>
                                <span className="text-xs font-bold text-purple-600 uppercase tracking-widest">خطتك الحالية</span>
                                <h3 className="text-2xl font-bold text-slate-800 mt-1">WebLY Pro</h3>
                                <p className="text-slate-500 text-sm mt-1">لديك حق الوصول الكامل إلى كافة المميزات المتقدمة.</p>
                            </div>
                            <button
                                onClick={handleUpgrade}
                                className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 shadow-lg shadow-purple-200 transition-all transform hover:scale-105"
                            >
                                ترقية الخطة
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                                { label: 'الأقماع', used: 3, total: 10, unit: 'أقماع' },
                                { label: 'المشاهدات', used: 450, total: '∞', unit: 'مشاهدة' },
                                { label: 'العملاء', used: 120, total: 500, unit: 'عميل' },
                            ].map((stat) => (
                                <div key={stat.label} className="p-4 border border-slate-100 rounded-xl">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-xs font-bold text-slate-500">{stat.label}</span>
                                        <span className="text-xs font-bold text-purple-600">{stat.used} / {stat.total}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="bg-purple-600 h-full transition-all duration-1000"
                                            style={{ width: stat.total === '∞' ? '100%' : `${(stat.used / (stat.total as number)) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* DOMAIN MODAL */}
            {isDomainModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200 text-right">
                        <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-6">
                            <Globe size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-4 text-slate-800">إضافة نطاق مخصص</h3>
                        <p className="text-slate-500 mb-6 text-sm leading-relaxed">
                            قم بتعزيز علامتك التجارية بربط نطاقك الخاص. ستحتاج إلى توجيه سجلات
                            <span className="font-mono bg-slate-100 px-1 mx-1 text-purple-600 uppercase">cname</span>
                            إلى خوادمنا لإتمام العملية.
                        </p>
                        <input type="text" placeholder="مثال: mydomain.com" className="w-full px-4 py-3 rounded-xl border border-slate-200 mb-6 focus:ring-2 focus:ring-purple-600 outline-none text-left" dir="ltr" />
                        <div className="flex gap-3">
                            <button onClick={() => setIsDomainModalOpen(false)} className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all">تحقق وربط</button>
                            <button onClick={() => setIsDomainModalOpen(false)} className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all">إلغاء</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
