'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Check, AlertTriangle, CreditCard } from 'lucide-react';

// Wrap content in Suspense for useSearchParams
function BillingContent() {
    const searchParams = useSearchParams();
    const expired = searchParams.get('expired') === 'true';
    const router = useRouter();
    const [isUpgrading, setIsUpgrading] = useState<string | null>(null);

    const handleUpgrade = async (plan: string) => {
        setIsUpgrading(plan);

        // Mock API Call / Payment Processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Success Mock
        router.push('/dashboard');
    };

    const handleResetTrial = async () => {
        // Mock Reset
        alert("Trial Extended by 14 Days!");
        router.push('/dashboard');
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans" dir="rtl">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header / Alert */}
                <div className="text-center">
                    {expired ? (
                        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 mb-8 max-w-2xl mx-auto animate-pulse-slow">
                            <div className="flex items-center justify-center gap-3 text-red-700 font-bold text-lg mb-2">
                                <AlertTriangle size={24} />
                                <span>انتهت فترتك التجريبية (Trial Expired)</span>
                            </div>
                            <p className="text-red-600">
                                يرجى ترقية حسابك للمتابعة في استخدام المنصة والحفاظ على بياناتك.
                            </p>
                        </div>
                    ) : (
                        <h1 className="text-3xl font-black text-slate-900 mb-2">إدارة اشتراكك</h1>
                    )}
                    <p className="text-slate-500">اختر الخطة المناسبة لعملك</p>
                </div>

                {/* Pricing Grid */}
                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* Solo Plan */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col hover:border-indigo-300 transition-all hover:shadow-md relative overflow-hidden">
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">مُستقل (Solo)</h3>
                        <p className="text-slate-500 mb-6 font-medium">مثالية للبداية وبناء أول موقع</p>

                        <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-4xl font-black text-slate-900">40</span>
                            <span className="text-xl font-bold text-slate-600">د.ل</span>
                            <span className="text-slate-400">/ شهرياً</span>
                        </div>

                        <ul className="space-y-4 mb-8 flex-1">
                            {['موقع إلكتروني واحد', '3 أقماع مبيعات', '5,000 زائر شهرياً', 'ربط نطاق خاص (Domain)'].map((feat, i) => (
                                <li key={i} className="flex items-center gap-3 text-slate-700">
                                    <div className="bg-indigo-50 p-1 rounded-full text-indigo-600"><Check size={14} /></div>
                                    <span className="font-medium text-sm">{feat}</span>
                                </li>
                            ))}
                        </ul>

                        <button
                            onClick={() => handleUpgrade('solo')}
                            disabled={!!isUpgrading}
                            className="w-full py-4 rounded-xl bg-white border-2 border-slate-200 text-slate-700 font-bold hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm"
                        >
                            {isUpgrading === 'solo' ? 'جاري المعالجة...' : 'ترقية الآن (Upgrade)'}
                        </button>
                    </div>

                    {/* Business Plan */}
                    <div className="bg-white rounded-2xl shadow-lg border-2 border-indigo-600 p-8 flex flex-col relative overflow-hidden transform md:-translate-y-4">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-1 text-xs font-bold rounded-b-lg">
                            الأكثر طلباً
                        </div>

                        <h3 className="text-2xl font-bold text-slate-900 mb-2 mt-2">أعمال (Business)</h3>
                        <p className="text-slate-500 mb-6 font-medium">للشركات التي تبحث عن النمو</p>

                        <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-4xl font-black text-slate-900">64</span>
                            <span className="text-xl font-bold text-slate-600">د.ل</span>
                            <span className="text-slate-400">/ شهرياً</span>
                        </div>

                        <ul className="space-y-4 mb-8 flex-1">
                            {['3 مواقع إلكترونية', '10 أقماع مبيعات', '20,000 زائر شهرياً', 'إزالة شعار المنصة', 'دعم فني ذو أولوية'].map((feat, i) => (
                                <li key={i} className="flex items-center gap-3 text-slate-700">
                                    <div className="bg-indigo-100 p-1 rounded-full text-indigo-700"><Check size={14} /></div>
                                    <span className="font-medium text-sm">{feat}</span>
                                </li>
                            ))}
                        </ul>

                        <button
                            onClick={() => handleUpgrade('business')}
                            disabled={!!isUpgrading}
                            className="w-full py-4 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                        >
                            {isUpgrading === 'business' ? 'جاري المعالجة...' : 'ترقية الآن (Upgrade)'}
                        </button>
                    </div>
                </div>

                {/* Trust / Payments */}
                <div className="text-center pt-8 border-t border-slate-200 max-w-2xl mx-auto">
                    <p className="text-slate-400 text-sm mb-4 font-medium">نقبل الدفع عبر</p>
                    <div className="flex justify-center gap-6 opacity-60 grayscale hover:grayscale-0 transition-all">
                        {/* Using simple text/icons/placeholders as requested icons might not be available as Lucide icons. Using CreditCard general icon + Text labels acting as icons */}
                        <div className="flex items-center gap-2 border border-slate-300 rounded px-2 py-1 bg-white">
                            <span className="font-bold text-xs text-slate-700">SADAD</span>
                        </div>
                        <div className="flex items-center gap-2 border border-slate-300 rounded px-2 py-1 bg-white">
                            <span className="font-bold text-xs text-slate-700">TADAWUL</span>
                        </div>
                        <div className="flex items-center gap-2 border border-slate-300 rounded px-2 py-1 bg-white">
                            <CreditCard size={16} />
                            <span className="font-bold text-xs text-slate-700">Card</span>
                        </div>
                    </div>
                </div>

                {/* Dev Only: Reset Trial */}
                {process.env.NODE_ENV === 'development' && (
                    <div className="fixed bottom-4 left-4 opacity-50 hover:opacity-100 transition-opacity">
                        <button
                            onClick={handleResetTrial}
                            className="bg-gray-800 text-white text-xs px-3 py-1 rounded shadow"
                        >
                            [DEV] Reset Trial (+14 Days)
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}

export default function BillingPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>}>
            <BillingContent />
        </Suspense>
    );
}
