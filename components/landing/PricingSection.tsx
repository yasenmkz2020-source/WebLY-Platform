'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Star, Zap, Crown, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

const PricingSection = () => {
    const [isAnnual, setIsAnnual] = useState(false);

    // Exchange rates placeholder for future expansion
    // const LYD_TO_USD = 0.20;
    // const LYD_TO_EUR = 0.19;

    const plans = [
        {
            id: 'solo',
            name: 'مُستقل (Solo)',
            price: 50,
            annualPrice: 480, // 50 * 12 * 0.8 = 480 (20% off)
            description: 'مثالية للبداية وبناء أول موقع.',
            features: [
                'موقع إلكتروني واحد',
                'قمع مبيعات واحد (Funnel)',
                '5,000 زائر شهرياً',
                'دعم فني أساسي',
                'لوحة تحكم بالعربية'
            ],
            icon: Zap,
            popular: false,
            buttonText: 'ابدأ مجاناً',
            buttonVariant: 'outline'
        },
        {
            id: 'business',
            name: 'أعمال (Business)',
            price: 80,
            annualPrice: 768, // 80 * 12 * 0.8 = 768
            description: 'للشركات التي تبحث عن النمو والتوسع.',
            features: [
                '3 مواقع إلكترونية',
                '5 أقماع مبيعات (Funnels)',
                'ربط نطاق خاص (Domain)',
                '20,000 زائر شهرياً',
                'اختبار A/B للتحسين',
                'تحليلات متقدمة',
                'إزالة شعار المنصة'
            ],
            icon: ShieldCheck,
            popular: true,
            buttonText: 'ابدأ التجربة المجانية',
            buttonVariant: 'primary'
        },
        {
            id: 'vip',
            name: 'كبار الشخصيات (VIP)',
            price: 160,
            annualPrice: 1536, // 160 * 12 * 0.8 = 1536
            description: 'قوة غير محدودة للمسوقين المحترفين.',
            features: [
                'مواقع غير محدودة',
                'أقماع غير محدودة',
                'دعم فني ذو أولوية (VIP)',
                'إزالة العلامة المائية',
                '100,000 زائر شهرياً',
                'تحليلات الزوار المباشرة'
            ],
            icon: Star,
            popular: false,
            buttonText: 'اشترك الآن',
            buttonVariant: 'outline'
        }
    ];

    const elitePlan = {
        id: 'elite',
        name: 'النخبة (Elite VIP+)',
        price: 250,
        annualPrice: 2400, // 250 * 12 * 0.8 = 2400
        description: 'شراكة استراتيجية لنمو هائل، مع فريق دعم مخصص.',
        features: [
            'مدير حساب مخصص لك',
            'إعداد كامل للموقع (Done-For-You)',
            'زوار غير محدودين',
            'وصول كامل للـ API',
            'دعم هاتفي 24/7',
            'جلسات استشارية شهرية',
            'خيارات White Label'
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
                    <div className="flex items-center justify-center gap-6 mb-8">
                        <span className={`text-lg font-bold transition-colors ${!isAnnual ? 'text-slate-900' : 'text-slate-400'}`}>
                            شهري
                        </span>

                        <button
                            onClick={() => setIsAnnual(!isAnnual)}
                            className="relative w-20 h-10 bg-indigo-600 rounded-full p-1 cursor-pointer focus:outline-none focus:ring-4 focus:ring-indigo-200 transition-colors"
                            aria-level={isAnnual ? 2 : 1} // simple aria fix
                        >
                            <motion.div
                                className="w-8 h-8 bg-white rounded-full shadow-md"
                                layout
                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                style={{
                                    // In RTL, left/right logic can be tricky with absolute positioning if not handled carefully.
                                    // Instead of animating 'left' or 'right', we can use flex alignment or verify layout prop.
                                    // We will explicitly control feature x offset? 
                                    // Actually, framer-motion `layout` prop handles flex changes automatically if justify-content changes.
                                    // Let's use flex container on parent.
                                }}
                            />
                            <div className={`absolute inset-0 flex items-center px-1 ${isAnnual ? 'justify-start' : 'justify-end'}`}>
                                {/* Invisible spacer to drive the layout animation if we were using justify-content, 
                      but actually `motion.div` works best with layout prop if the parent changes justify-content.
                      Let's rework the parent button to use flex. */}
                            </div>
                        </button>
                        {/* The actual implementing of the toggle correctly with Framer Motion: */}
                        <div
                            className="relative flex items-center p-1 w-20 h-10 bg-indigo-600 rounded-full cursor-pointer"
                            onClick={() => setIsAnnual(!isAnnual)}
                        >
                            <motion.div
                                className="w-8 h-8 bg-white rounded-full shadow-sm z-10"
                                layout
                                transition={{ type: "spring", stiffness: 700, damping: 30 }}
                                // 'mr-auto' pushes it to the left (end in RTL) when isAnnual is true?
                                // RTL: mr-auto -> pushes to Left.
                                // isAnnual=true (Yearly) -> We want circle on the Left? Or Right?
                                // Usually Right = On/True in many UIs, but in RTL layout, flows start Right.
                                // Let's assume standard: Monthly (Left/Start) -> Yearly (Right/End).
                                // In RTL: Start is Right. So Monthly is Right. Yearly is Left.
                                // If isAnnual(true), we want it on the Left.
                                style={{
                                    marginRight: isAnnual ? 'auto' : '0',
                                    marginLeft: isAnnual ? '0' : 'auto',
                                }}
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <span className={`text-lg font-bold transition-colors ${isAnnual ? 'text-slate-900' : 'text-slate-400'}`}>
                                سنوي
                            </span>
                            <motion.span
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{
                                    duration: 0.5,
                                    repeat: Infinity,
                                    repeatType: "reverse"
                                }}
                                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-green-100 text-green-700 border border-green-200"
                            >
                                وفر 20%
                            </motion.span>
                        </div>
                    </div>
                </div>

                {/* Spacer to prevent overlap */}
                <div className="h-8"></div>

                {/* Grid 1: Top 3 Plans */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 max-w-6xl mx-auto">
                    {plans.map((plan) => (
                        <div
                            key={plan.id}
                            className={`relative flex flex-col p-8 rounded-3xl transition-all duration-300 ${plan.popular
                                    ? 'bg-white border-2 border-indigo-600 shadow-2xl scale-105 z-10'
                                    : 'bg-white border border-slate-100 shadow-lg hover:shadow-xl hover:-translate-y-1'
                                }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg tracking-wide whitespace-nowrap">
                                    الأكثر طلباً 🔥
                                </div>
                            )}

                            <div className="mb-6">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${plan.popular ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}>
                                    <plan.icon size={24} strokeWidth={2.5} />
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-2">{plan.name}</h3>
                                <p className="text-slate-500 text-sm h-10">{plan.description}</p>
                            </div>

                            <div className="mb-8">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-5xl font-black text-slate-900">
                                        {isAnnual ? Math.round(plan.annualPrice / 12) : plan.price}
                                    </span>
                                    <span className="text-xl font-bold text-slate-600">د.ل</span>
                                    <span className="text-slate-400">/ شهرياً</span>
                                </div>
                                {isAnnual && (
                                    <p className="text-xs text-green-600 font-bold mt-2">
                                        تدفع {plan.annualPrice} د.ل سنوياً (وفرت 20%)
                                    </p>
                                )}
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <Check className={`w-5 h-5 mt-0.5 flex-shrink-0 ${plan.popular ? 'text-indigo-600' : 'text-slate-400'}`} />
                                        <span className="text-slate-700 font-medium text-sm">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button className={`w-full py-4 rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-2 ${plan.popular
                                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
                                    : 'bg-slate-50 text-slate-900 hover:bg-slate-100 border border-slate-200'
                                }`}>
                                {plan.buttonText}
                                {plan.popular && <ArrowRight size={18} />}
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
                                <span>خطة النخبة الحصرية</span>
                            </div>
                            <h3 className="text-3xl md:text-4xl font-black text-white mb-4">
                                {elitePlan.name}
                            </h3>
                            <p className="text-lg text-slate-400 mb-8 max-w-xl">
                                {elitePlan.description}
                            </p>

                            <div className="flex flex-wrap gap-x-8 gap-y-4 justify-center md:justify-start">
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

                        <div className="flex-shrink-0 w-full md:w-auto min-w-[300px] z-10 bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm text-center">
                            <p className="text-slate-400 text-sm mb-2">استثمارك السنوي</p>
                            <div className="flex items-baseline justify-center gap-1 mb-6">
                                <span className="text-5xl font-black text-white">
                                    {isAnnual ? Math.round(elitePlan.annualPrice / 12) : elitePlan.price}
                                </span>
                                <span className="text-2xl font-bold text-yellow-500">د.ل</span>
                                <span className="text-slate-500">/ شهر</span>
                            </div>
                            <p className="text-xs text-slate-500 mb-6">
                                {isAnnual
                                    ? `يتم دفع ${elitePlan.annualPrice} د.ل سنوياً`
                                    : 'يتم دفع الاشتراك شهرياً'
                                }
                            </p>

                            <button className="w-full py-4 px-8 bg-white text-slate-900 hover:bg-slate-100 rounded-xl font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-2 group">
                                <Sparkles size={20} className="text-yellow-600" />
                                <span>{elitePlan.buttonText}</span>
                                <ArrowRight size={18} className="group-hover:-translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
};

export default PricingSection;
