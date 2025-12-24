"use client";
import React, { useState } from 'react';
import { Check, Info, Zap, Star, Shield, HelpCircle } from 'lucide-react';


type BillingCycle = 'monthly' | 'yearly';

// Fixed LYD prices
const prices = {
    starter: { monthly: 29, yearly: 278 },
    pro: { monthly: 49, yearly: 470 },
    agency: { monthly: 99, yearly: 950 },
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
            'دعم فني عبر البريد', // Email Support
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
            '10 أقماع بيعية', // 10 Funnels
            '3 أسماء نطاقات', // 3 Domains
            '50,000 زائر شهرياً',
            'اختبارات A/B غير محدودة', // A/B Testing
            'أتمتة البريد الإلكتروني', // Email Automation
            'إزالة شعار المنصة' // Remove Branding
        ],
        highlight: true,
        tag: 'ينصح به', // Most Popular
        buttonText: 'اشترك الآن',
    },
    {
        id: 'agency',
        name: 'الوكالة',
        nameEn: 'Agency',
        icon: Shield,
        description: 'حلول متكاملة للوكالات والشركات الكبرى',
        features: [
            'أقماع بيعية غير محدودة', // Unlimited Funnels
            'نطاقات غير محدودة', // Unlimited Domains
            'زوار غير محدودين', // Unlimited Visitors
            'دعم فني ذو أولوية (Priority)', // Priority Support
            'استضافة فيديوهات غير محدودة', // (Implicit in "Agency" usually, but keeping aligned)
            'نظام الأفلييت الخاص بك' // Affiliate System
        ],
        highlight: false,
        buttonText: 'تواصل معنا',
    },
];

export default function UpgradePage() {
    const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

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

                    {/* Billing Toggle (Centralized) */}
                    <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm flex items-center relative">
                        <button
                            onClick={() => setBillingCycle('monthly')}
                            className={`px-8 py-3 rounded-lg text-sm font-bold transition-all duration-200 ${billingCycle === 'monthly' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            شهري
                        </button>
                        <button
                            onClick={() => setBillingCycle('yearly')}
                            className={`px-8 py-3 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 ${billingCycle === 'yearly' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            سنوي
                            <span className="bg-brand-100 text-brand-700 text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap">
                                وفر 20%
                            </span>
                        </button>
                    </div>

                </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative py-4">

                    {/* Background Decorative Blob */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[80%] bg-linear-to-r from-purple-100/40 via-blue-50/40 to-pink-100/40 blur-3xl rounded-full -z-10 pointer-events-none opacity-60"></div>

                    {plans.map((plan) => {
                        const price = prices[plan.id as keyof typeof prices][billingCycle];

                        return (
                            <div
                                key={plan.id}
                                className={`relative bg-white rounded-3xl p-8 flex flex-col transition-all duration-300 ${plan.highlight
                                    ? 'border-2 border-brand-500 shadow-2xl scale-105 z-10'
                                    : 'border border-slate-100 shadow-xl shadow-slate-200/60 hover:shadow-2xl hover:-translate-y-1 z-0'
                                    }`}
                            >
                                {plan.highlight && (
                                    <div className="absolute -top-5 right-1/2 translate-x-1/2 bg-linear-to-r from-brand-600 to-fuchsia-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg shadow-brand-500/30 flex items-center gap-1">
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
                                            {price}
                                        </span>
                                        <span className="text-lg font-normal text-slate-500 mr-1">د.ل</span>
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
