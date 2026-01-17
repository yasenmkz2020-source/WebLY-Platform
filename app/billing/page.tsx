'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, AlertTriangle } from 'lucide-react';

function BillingContent() {
    const searchParams = useSearchParams();
    const expired = searchParams.get('expired') === 'true';

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans" dir="rtl">
            <div className="max-w-5xl mx-auto space-y-8">

                <div className="text-center">
                    {expired ? (
                        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-8 mb-8 max-w-2xl mx-auto shadow-sm">
                            <div className="flex items-center justify-center gap-3 text-red-700 font-bold text-xl mb-3">
                                <AlertTriangle size={32} />
                                <span>انتهت فترتك التجريبية (Trial Expired)</span>
                            </div>
                            <p className="text-red-600 mb-6 text-lg">
                                يرجى ترقية حسابك للمتابعة في استخدام المنصة والحفاظ على بياناتك.
                            </p>
                            <a href="/upgrade" className="inline-block bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-all">
                                ترقية الآن
                            </a>
                        </div>
                    ) : (
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 mb-2">إدارة اشتراكك</h1>
                            <p className="text-slate-500">اختر الخطة المناسبة لعملك</p>
                        </div>
                    )}
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* Solo Plan */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col hover:border-indigo-300 transition-all">
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">مُستقل (Solo)</h3>
                        <p className="text-slate-500 mb-6">40 د.ل / شهرياً</p>
                        <a href="/upgrade?plan=solo" className="w-full py-4 text-center rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all">
                            اختر هذه الخطة
                        </a>
                    </div>

                    {/* Business Plan */}
                    <div className="bg-white rounded-2xl shadow-lg border-2 border-indigo-600 p-8 flex flex-col">
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">أعمال (Business)</h3>
                        <p className="text-slate-500 mb-6">64 د.ل / شهرياً</p>
                        <a href="/upgrade?plan=business" className="w-full py-4 text-center rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all">
                            اختر هذه الخطة
                        </a>
                    </div>
                </div>

                <div className="text-center pt-8">
                    <a href="/dashboard" className="text-slate-400 hover:text-indigo-600 transition-colors">
                        العودة للوحة التحكم
                    </a>
                </div>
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
