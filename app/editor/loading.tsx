"use client";

import React, { useState, useEffect } from 'react';
import { Wand2 } from 'lucide-react';

const LOADING_TIPS = [
    'نصيحة: الصفحات الأبسط تحقق مبيعات أعلى.',
    'هل تعلم؟ يمكنك نسخ العناصر بسرعة باستخدام Ctrl+C.',
    'نصيحة: أضف آراء العملاء لزيادة الثقة واستعراض التجارب.',
    'نصيحة: استخدام الألوان المتناسقة يريح عين الزائر ويزيد مدة بقائه.',
    'هل تعلم؟ سرعة تحميل الصفحة عامل أساسي في تصدر نتائج البحث.',
    'نصيحة: اجعل زر الدعوة للإجراء (CTA) واضحاً وبارزاً.'
];

export default function EditorLoading() {
    const [tip, setTip] = useState('');

    useEffect(() => {
        // Hydration safe selection
        const randomTip = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
        setTip(randomTip);
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-purple-50/50 to-slate-50" dir="rtl">
            <style jsx global>{`
                @keyframes loading-bar {
                    0% { transform: translateX(-150%); width: 40%; }
                    50% { width: 60%; }
                    100% { transform: translateX(250%); width: 40%; }
                }
                @keyframes pulse-scale {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
                .animate-loading-bar {
                    animation: loading-bar 1.5s infinite linear;
                }
                .animate-pulse-scale {
                    animation: pulse-scale 2s infinite ease-in-out;
                }
            `}</style>

            <div className="text-center space-y-8 animate-in fade-in zoom-in duration-500">
                {/* Logo & Animation */}
                <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                    <div className="absolute inset-0 bg-purple-100 rounded-full animate-ping opacity-20"></div>
                    <div className="w-20 h-20 bg-white rounded-2xl shadow-xl flex items-center justify-center border border-purple-100 animate-pulse-scale relative z-10 transition-transform">
                        <Wand2 size={40} className="text-purple-600" strokeWidth={1.5} />
                    </div>
                </div>

                {/* Main Text & Progress */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-slate-700">جاري تحضير ورشة العمل...</h2>

                    <div className="w-64 h-1.5 bg-slate-200 rounded-full overflow-hidden mx-auto relative dir-ltr">
                        <div className="absolute top-0 bottom-0 left-0 bg-purple-600 rounded-full animate-loading-bar h-full"></div>
                    </div>
                </div>

                {/* Wisdom Tip */}
                <div className="max-w-xs mx-auto min-h-[24px]">
                    <p className="text-sm font-medium text-slate-400 animate-in slide-in-from-bottom-2 fade-in duration-700 delay-200">
                        {tip}
                    </p>
                </div>
            </div>
        </div>
    );
}
