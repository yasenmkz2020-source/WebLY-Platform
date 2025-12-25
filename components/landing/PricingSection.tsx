'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Star, Zap, Crown, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import ComparisonTable from './ComparisonTable';

interface PricingProps {
    currentTier?: string;
    onPlanSelect?: (plan: any) => void;
}

const PricingSection = ({ currentTier, onPlanSelect }: PricingProps) => {
    const [isAnnual, setIsAnnual] = useState(false);

    // Exchange rates placeholder for future expansion
    // const LYD_TO_USD = 0.20;
    // const LYD_TO_EUR = 0.19;

    const plans = [
        {
            id: 'solo',
            tierKey: 'solo',
            name: 'مُستقل (Solo)',
            price: 40,
            annualPrice: 384,
            description: 'مثالية للبداية وبناء أول موقع.',
            icon: Zap,
            popular: false,
            buttonText: 'ابدأ مجاناً',
            buttonVariant: 'outline'
        },
        {
            id: 'business',
            tierKey: 'business',
            name: 'أعمال (Business)',
            price: 64,
            annualPrice: 614,
            description: 'للشركات التي تبحث عن النمو والتوسع.',
            icon: ShieldCheck,
            popular: true,
            buttonText: 'ابدأ التجربة المجانية',
            buttonVariant: 'primary'
        },
        {
            id: 'vip',
            tierKey: 'vip',
            name: 'كبار الشخصيات (VIP)',
            price: 128,
            annualPrice: 1229,
            description: 'قوة غير محدودة للمسوقين المحترفين.',
            icon: Star,
            popular: false,
            buttonText: 'اشترك الآن',
            buttonVariant: 'outline'
        }
    ];

    const PRICING_FEATURES = [
        {
            tiers: { solo: 'موقع إلكتروني واحد', business: '3 مواقع إلكترونية', vip: '10 مواقع إلكترونية' }
        },
        {
            tiers: { solo: '3 أقماع مبيعات', business: '10 أقماع مبيعات', vip: '50 قمع مبيعات' }
        },
        {
            tiers: { solo: '5,000 زائر شهرياً', business: '20,000 زائر شهرياً', vip: '100,000 زائر شهرياً' }
        },
        {
            label: 'ربط نطاق خاص (Domain)',
            tiers: { solo: true, business: true, vip: true }
        },
        {
            label: 'إزالة شعار ويبلي',
            tiers: { solo: false, business: true, vip: true }
        },
        {
            label: 'اختبار A/B للتحسين',
            tiers: { solo: false, business: true, vip: true }
        },
        {
            tiers: { solo: 'دعم عبر البريد', business: 'دعم فني أساسي', vip: 'دعم فني ذو أولوية (VIP)' }
        },
        {
            label: 'حسابات فريق (2 مستخدمين)',
            tiers: { solo: false, business: false, vip: true }
        }
    ];

    const elitePlan = {
        id: 'vip_plus',
        name: 'VIP+',
        price: 4995, // Annual only
        annualPrice: 4995,
        description: 'باقة كبار الشخصيات بلس (Exclusive VIP Plus Access)',
        features: [
            'مواقع غير محدودة',
            'أقماع بيع (Funnels) غير محدودة',
            'زيارات غير محدودة',
            'تصميم موقعك بالكامل مجاناً',
            'مدير حساب مخصص',
            'DDoS Protection (حماية متقدمة)',
            'Priority Support 24/7 (دعم فني ذو أولوية)',
            'API Access (وصول كامل للـ API)',
            'والمزيد...'
        ],
        icon: Crown,
        buttonText: 'تواصل مع المبيعات'
    };

    return (
        <section className="py-24 bg-slate-50 overflow-hidden" dir="rtl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-16 relative z-10">
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                        خطط تناسب جميع مراحل نموك
                    </h2>
                    <p className="text-xl text-slate-500 mb-10">
                        ابدأ صغيراً واكبر معنا. يمكنك تغيير خطتك في أي وقت.
                    </p>

                    {/* Toggle */}
                    <div className="flex flex-col items-center gap-4 mb-10">
                        {/* Top Row: Labels */}
                        <div className="flex items-center gap-12">
                            <motion.span
                                onClick={() => setIsAnnual(false)}
                                animate={{
                                    scale: !isAnnual ? 1.2 : 0.9,
                                    opacity: !isAnnual ? 1 : 0.5,
                                    color: !isAnnual ? '#4f46e5' : '#94a3b8'
                                }}
                                className="text-lg font-bold cursor-pointer"
                            >
                                شهري
                            </motion.span>

                            <div className="relative">
                                {/* Badge */}
                                <motion.div
                                    animate={{ y: [0, -3, 0] }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -top-8 left-1/2 -translate-x-1/2 bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-1 rounded-full shadow-sm whitespace-nowrap"
                                >
                                    وفر 20%
                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-yellow-100 rotate-45"></div>
                                </motion.div>

                                <motion.span
                                    onClick={() => setIsAnnual(true)}
                                    initial={false}
                                    animate={{
                                        scale: isAnnual ? 1.2 : 0.9,
                                        opacity: isAnnual ? 1 : 0.5,
                                        color: isAnnual ? '#4f46e5' : '#94a3b8'
                                    }}
                                    className="text-lg font-bold cursor-pointer inline-block"
                                >
                                    سنوي
                                </motion.span>
                            </div>
                        </div>

                        {/* Bottom Row: Switch */}
                        <div
                            onClick={() => setIsAnnual(!isAnnual)}
                            className={`flex items-center p-1 w-16 h-8 rounded-full cursor-pointer transition-colors duration-300 ${isAnnual ? 'bg-indigo-600 justify-end' : 'bg-gray-300 justify-start'}`}
                        >
                            <motion.div
                                layout
                                transition={{ type: "spring", stiffness: 700, damping: 30 }}
                                className="w-6 h-6 bg-white rounded-full shadow-md"
                            />
                        </div>
                    </div>
                </div>

                {/* Spacer to prevent overlap */}
                <div className="h-8"></div>

                {/* Grid 1: Top 3 Plans */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-6xl mx-auto">
                    {plans.map((plan) => (
                        <div
                            key={plan.id}
                            className={`relative flex flex-col p-6 rounded-2xl transition-all duration-300 h-full ${plan.popular
                                ? 'bg-white border-2 border-purple-600 shadow-md z-10'
                                : 'bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.02]'
                                }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white px-4 py-1 rounded-full text-xs font-bold shadow-sm tracking-wide whitespace-nowrap">
                                    الأكثر طلباً 🔥
                                </div>
                            )}

                            <div className="mb-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${plan.popular ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-600'}`}>
                                    <plan.icon size={18} strokeWidth={2.5} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                                <p className="text-slate-500 text-sm h-10 leading-snug">{plan.description}</p>
                            </div>

                            <div className="mb-6">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-extrabold text-slate-900">
                                        {isAnnual ? Math.round(plan.annualPrice / 12) : plan.price}
                                    </span>
                                    <span className="text-lg font-bold text-slate-600">د.ل</span>
                                    <span className="text-slate-400 text-sm">/ شهرياً</span>
                                </div>
                                {isAnnual && (
                                    <p className="text-xs text-green-600 font-bold mt-1">
                                        تدفع {plan.annualPrice} د.ل سنوياً (وفرت 20%)
                                    </p>
                                )}
                            </div>

                            <ul className="space-y-0 mb-6 flex-1">
                                {PRICING_FEATURES.map((feature, idx) => {
                                    // @ts-ignore
                                    const value = feature.tiers[plan.tierKey];
                                    const isIncluded = value !== false;
                                    const displayText = typeof value === 'string' ? value : feature.label;

                                    return (
                                        <li key={idx} className="flex items-center h-10 border-b border-gray-50 text-sm">
                                            {isIncluded ? (
                                                <div className="flex items-center gap-2.5 w-full">
                                                    <Check className={`w-4 h-4 shrink-0 ${plan.popular ? 'text-purple-600' : 'text-slate-600'}`} />
                                                    <span className={`font-medium ${plan.popular ? 'text-slate-900' : 'text-slate-700'}`}>
                                                        {displayText}
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2.5 w-full text-slate-400">
                                                    <X className="w-4 h-4 shrink-0 opacity-50" />
                                                    <span className="font-light line-through decoration-slate-300">
                                                        {feature.label || displayText}
                                                    </span>
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>

                            <div className="flex-1"></div>

                            <button
                                onClick={() => onPlanSelect ? onPlanSelect(plan) : window.location.href = '/signup'}
                                disabled={currentTier === plan.id}
                                className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-300 shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 ${currentTier === plan.id
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                                    : plan.popular
                                        ? 'bg-purple-600 text-white hover:bg-purple-700 active:bg-purple-800'
                                        : 'bg-slate-50 text-slate-900 hover:bg-slate-100 border border-slate-200'
                                    }`}>
                                {currentTier === plan.id ? 'الخطة الحالية' : currentTier ? 'التحويل لهذه الخطة' : plan.buttonText}
                                {plan.popular && currentTier !== plan.id && <ArrowRight size={16} />}
                            </button>
                        </div>
                    ))}
                </div>

                {/* Row 2: Elite Plan (Full Width) */}
                <div className="max-w-6xl mx-auto">
                    <div className="relative overflow-hidden bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 p-8 md:p-12 flex flex-col md:flex-row items-center gap-12">

                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

                        <div className="flex-1 z-10 text-center md:text-right">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-yellow-500 text-sm font-bold mb-6">
                                <Crown size={16} />
                                <span dir="ltr">VIP+ Plan</span>
                                <span className="mr-2 bg-yellow-500 text-slate-900 text-[10px] px-2 py-0.5 rounded-full">خطة سنوية فقط</span>
                            </div>
                            <h3 className="text-3xl md:text-4xl font-black text-white mb-4">
                                {elitePlan.name}
                            </h3>
                            <p className="text-lg text-slate-400 mb-8 max-w-xl leading-relaxed">
                                {elitePlan.description}
                            </p>

                            <div className="flex flex-wrap gap-x-8 gap-y-6 justify-center md:justify-start">
                                {elitePlan.features.map((feature, idx) => (
                                    <div key={idx} className="flex items-center gap-3 text-white/90">
                                        <div className="p-1 rounded-full bg-yellow-500/10">
                                            <Check className="w-4 h-4 text-yellow-500" />
                                        </div>
                                        <span className="text-sm font-medium">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="shrink-0 w-full md:w-auto min-w-[300px] z-10 bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm text-center">
                            <p className="text-slate-400 text-sm mb-2">استثمارك السنوي</p>
                            <div className="flex items-baseline justify-center gap-1 mb-6">
                                <span className="text-5xl font-black text-white">4,995</span>
                                <span className="text-2xl font-bold text-yellow-500">د.ل</span>
                                <span className="text-slate-500">/ سنوياً</span>
                            </div>
                            <p className="text-xs text-slate-500 mb-6">
                                يتم دفع 4,995 د.ل سنوياً (شامل كل شيء)
                            </p>

                            <button
                                onClick={() => onPlanSelect ? onPlanSelect(elitePlan) : window.location.href = '/signup'}
                                disabled={currentTier === elitePlan.id}
                                className={`w-full py-4 px-8 rounded-xl font-bold text-lg transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 flex items-center justify-center gap-2 group ${currentTier === elitePlan.id
                                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed shadow-none hover:shadow-none hover:scale-100'
                                    : 'bg-white text-slate-900 hover:bg-slate-100'
                                    }`}>
                                <Sparkles size={20} className={currentTier === elitePlan.id ? "text-slate-500" : "text-yellow-600"} />
                                <span>{currentTier === elitePlan.id ? 'الخطة الحالية' : elitePlan.buttonText}</span>
                                {currentTier !== elitePlan.id && <ArrowRight size={18} className="group-hover:-translate-x-1 transition-transform" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Comparison Table Section */}
                <div className="mt-24">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-black text-slate-900 mb-4">مقارنة الباقات بالتفصيل</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">قارن بين المميزات الدقيقة لكل باقة واختر الأنسب لاحتياجاتك</p>
                    </div>
                    <ComparisonTable />
                </div>

            </div>
        </section>
    );
};

export default PricingSection;
