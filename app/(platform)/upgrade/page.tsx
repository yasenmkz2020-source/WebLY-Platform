"use client";
import React, { useState } from 'react';
import { Check, Info, Zap, Star, Shield, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming generic utility exists, if not I'll just use template literals carefully

type Currency = 'LYD' | 'USD' | 'EUR';
type BillingCycle = 'monthly' | 'yearly';

const currencies = {
    LYD: { symbol: 'د.ل', label: 'دينار ليبي', position: 'right' }, // Right means symbol right of number (29 د.ل)
    USD: { symbol: '$', label: 'دولار أمريكي', position: 'left' },
    EUR: { symbol: '€', label: 'يورو', position: 'left' },
};

// Base monthly prices
const basePrices = {
    starter: { LYD: 29, USD: 4.5, EUR: 4 },
    pro: { LYD: 49, USD: 9, EUR: 7.5 },
    agency: { LYD: 99, USD: 19, EUR: 15.5 },
};

const plans = [
    {
        id: 'starter',
        name: 'المبتدئ',
        nameEn: 'Starter',
        icon: Star,
        description: 'مثالية للبدء في رحلة التسويق الرقمي',
        features: [
            '1 قمع بيعي (Funnel)',
            '1 اسم نطاق (Domain)',
            '5,000 زائر شهرياً',
            'دعم فني عبر البريد',
            'شهادة SSL مجانية'
        ],
        highlight: false,
        buttonText: 'ابدأ مجاناً',
    },
    {
        id: 'pro',
        name: 'المحترف',
        nameEn: 'Pro',
        icon: Zap,
        description: 'الأكثر شعبية للمسوقين ورواد الأعمال',
        features: [
            '10 أقماع بيعية',
            '3 أسماء نطاقات',
            '50,000 زائر شهرياً',
            'اختبارات A/B غير محدودة',
            'أتمتة البريد الإلكتروني',
            'إزالة شعار المنصة'
        ],
        highlight: true,
        tag: 'ينصح به',
        buttonText: 'اشترك الآن',
    },
    {
        id: 'agency',
        name: 'الوكالة',
        nameEn: 'Agency',
        icon: Shield,
        description: 'حلول متكاملة للوكالات والشركات الكبرى',
        features: [
            'أقماع بيعية غير محدودة',
            'نطاقات غير محدودة',
            'زوار غير محدودين',
            'دعم فني ذو أولوية (Priority)',
            'استضافة فيديوهات غير محدودة',
            'نظام الأفلييت الخاص بك'
        ],
        highlight: false,
        buttonText: 'تواصل معنا',
    },
];

export default function UpgradePage() {
    const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
    const [currency, setCurrency] = useState<Currency>('LYD');

    const calculatePrice = (planKey: keyof typeof basePrices) => {
        const monthly = basePrices[planKey][currency];
        if (billingCycle === 'yearly') {
            // 20% discount calculation
            return (monthly * 12 * 0.8).toFixed(currency === 'LYD' ? 0 : 2);
        }
        return monthly;
    };

    const getPriceDisplay = (price: string | number) => {
        const meta = currencies[currency];
        if (meta.position === 'right') {
            return <>{price} <span className="text-lg font-normal text-slate-500 mr-1">{meta.symbol}</span></>;
        }
        return <><span className="text-lg font-normal text-slate-500 ml-1">{meta.symbol}</span>{price}</>;
    };

    return (
        <div className="min-h-screen pb-20">
            {/* Header Section */}
            <div className="text-center pt-10 pb-12 px-4">
                <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">
                    اختر الخطة المناسبة <span className="text-brand-600 relative inline-block">
                        لنمو عملك
                        <svg className="absolute w-full h-3 -bottom-1 right-0 text-brand-200 -z-10" viewBox="0 0 100 20" preserveAspectRatio="none">
                            <path d="M0 20 Q 50 0 100 20" stroke="currentColor" strokeWidth="10" fill="none" />
                        </svg>
                    </span>
                </h1>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10">
                    خطط مرنة تناسب جميع المراحل، من المبتدئين إلى الوكالات الكبرى.
                    <br className="hidden md:block" />
                    يمكنك الترقية أو الإلغاء في أي وقت.
                </p>

                {/* Controls Container */}
                <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-12">

                    {/* Billing Toggle */}
                    <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm flex items-center relative">
                        <button
                            onClick={() => setBillingCycle('monthly')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${billingCycle === 'monthly' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            شهري
                        </button>
                        <button
                            onClick={() => setBillingCycle('yearly')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 ${billingCycle === 'yearly' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            سنوي
                            <span className="bg-brand-100 text-brand-700 text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap hidden sm:inline-block">
                                وفر 20%
                            </span>
                        </button>
                    </div>

                    {/* Currency Dropdown */}
                    <div className="relative">
                        <select
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value as Currency)}
                            className="bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl focus:ring-brand-500 focus:border-brand-500 block w-full p-3 pr-10 outline-none shadow-sm appearance-none cursor-pointer min-w-[140px]"
                            style={{ backgroundImage: 'none' }}
                        >
                            <option value="LYD">دينار ليبي (LYD)</option>
                            <option value="USD">دولار أمريكي (USD)</option>
                            <option value="EUR">يورو (EUR)</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                            <HelpCircle size={14} className="opacity-50" />
                        </div>
                    </div>

                </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative py-4">

                    {/* Background Decorative Blob */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[80%] bg-gradient-to-r from-purple-100/40 via-blue-50/40 to-pink-100/40 blur-3xl rounded-full -z-10 pointer-events-none opacity-60"></div>

                    {plans.map((plan) => {
                        const price = calculatePrice(plan.id as keyof typeof basePrices);

                        return (
                            <div
                                key={plan.id}
                                className={`relative bg-white rounded-3xl p-8 flex flex-col transition-all duration-300 ${plan.highlight
                                    ? 'border-2 border-brand-500 shadow-2xl scale-105 z-10'
                                    : 'border border-slate-100 shadow-xl hover:shadow-2xl hover:-translate-y-1 z-0'
                                    }`}
                            >
                                {plan.highlight && (
                                    <div className="absolute -top-5 right-1/2 translate-x-1/2 bg-gradient-to-r from-brand-600 to-fuchsia-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg shadow-brand-500/30 flex items-center gap-1">
                                        <Star size={14} fill="white" />
                                        {plan.tag}
                                    </div>
                                )}

                                <div className="mb-6">
                                    <h3 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
                                        <div className={`p-2 rounded-lg ${plan.highlight ? 'bg-brand-50 text-brand-600' : 'bg-slate-50 text-slate-600'}`}>
                                            <plan.icon size={20} />
                                        </div>
                                        {plan.name}
                                    </h3>
                                    <p className="text-slate-500 text-sm h-10">{plan.description}</p>
                                </div>

                                <div className="mb-8">
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
                                            {getPriceDisplay(price)}
                                        </span>
                                        <span className="text-slate-500 font-medium">/{billingCycle === 'monthly' ? 'شهر' : 'سنة'}</span>
                                    </div>
                                    {billingCycle === 'yearly' && (
                                        <p className="text-xs text-green-600 font-bold mt-2 bg-green-50 inline-block px-2 py-1 rounded">
                                            دفعة واحدة سنوياً
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-4 mb-8 flex-1">
                                    {plan.features.map((feature, i) => (
                                        <div key={i} className="flex items-start gap-3 text-sm text-slate-600">
                                            <div className={`mt-0.5 min-w-[20px] h-5 rounded-full flex items-center justify-center ${plan.highlight ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                                                <Check size={12} strokeWidth={3} />
                                            </div>
                                            <span className="leading-snug">{feature}</span>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    className={`w-full py-4 rounded-xl font-bold text-base transition-all duration-200 ${plan.highlight
                                        ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40'
                                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-200'
                                        }`}
                                >
                                    {plan.buttonText}
                                </button>
                            </div>
                        );
                    })}
                </div>

                {/* Guarantee */}
                <div className="mt-16 text-center">
                    <p className="text-slate-500 text-sm flex items-center justify-center gap-2">
                        <Shield size={16} className="text-slate-400" />
                        ضمان استرداد الأموال لمدة 14 يوماً. لا توجد أسئلة.
                    </p>
                </div>
            </div>
        </div>
    );
}
