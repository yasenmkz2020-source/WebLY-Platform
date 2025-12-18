import React, { useState, useEffect } from 'react';
import {
    CreditCard, Calendar, Check, AlertTriangle, FileText,
    Plus, Trash2, Star, Shield, Zap, TrendingUp, Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { billingService } from '../services/billingService';
import { BillingOverview, PricingPlan } from '../billingTypes';
import { CancellationSurvey } from './CancellationSurvey';

export const BillingDashboard: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<BillingOverview | null>(null);
    const [plans, setPlans] = useState<PricingPlan[]>([]);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [showCancelSurvey, setShowCancelSurvey] = useState(false);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        Promise.all([
            billingService.getBillingOverview(),
            billingService.getPlans()
        ]).then(([billingData, plansData]) => {
            setData(billingData);
            setPlans(plansData);
            setLoading(false);
        });
    }, []);

    const handleUpgrade = async (planId: string) => {
        setProcessing(true);
        await billingService.changePlan(planId);
        setProcessing(false);
        setShowUpgradeModal(false);
        alert("تم تحديث الباقة بنجاح!");
        // Refresh data logic would go here
    };

    const handleCancelRequest = () => {
        setShowCancelSurvey(true);
    };

    const handleSurveyConfirm = (reason: string, details?: string) => {
        // Log feedback to hypothetical DB
        console.log('Cancellation Reason:', reason, details);
        // Save to localStorage as mock DB
        const feedback = JSON.parse(localStorage.getItem('webly_cancellation_feedback') || '[]');
        feedback.push({
            reason,
            details,
            userId: 'current_user_id', // Mock ID
            date: new Date().toISOString()
        });
        localStorage.setItem('webly_cancellation_feedback', JSON.stringify(feedback));

        // Proceed with actual cancellation
        setShowCancelSurvey(false);
        alert("تم استلام طلب الإلغاء. سنفتقدك!");
        // Call cancellation API here...
    };

    if (loading) return <div className="p-10 text-center text-gray-500">جاري تحميل بيانات الفواتير...</div>;
    if (!data) return <div className="p-10 text-center text-red-500">حدث خطأ في تحميل البيانات.</div>;

    const currentPlan = plans.find(p => p.id === data.subscription?.planId) || plans[0];

    return (
        <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-6 md:p-10 font-[Cairo] overflow-y-auto" dir="rtl">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">إدارة الاشتراكات والفواتير</h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Current Plan Card */}
                <div className="lg:col-span-2 space-y-8">
                    <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-violet-500 to-fuchsia-500"></div>
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">الباقتك الحالية</h3>
                                <div className="flex items-center gap-3">
                                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{currentPlan.name}</h2>
                                    {data.subscription?.status === 'active' && (
                                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1">
                                            <Check size={12} /> نشط
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="text-left">
                                <p className="text-2xl font-bold text-violet-600">{currentPlan.price} {currentPlan.currency}<span className="text-sm text-gray-400 font-normal">/شهر</span></p>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-6 items-center bg-gray-50 dark:bg-gray-700/30 p-4 rounded-xl mb-6">
                            <div className="flex items-center gap-3 flex-1">
                                <div className="p-3 bg-violet-100 dark:bg-violet-900/50 rounded-lg text-violet-600">
                                    <Calendar size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">تاريخ التجديد القادم</p>
                                    <p className="font-bold text-gray-900 dark:text-white">
                                        {new Date(data.subscription?.currentPeriodEnd || '').toLocaleDateString('ar-LY')}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 flex-1">
                                <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-blue-600">
                                    <CreditCard size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">طريقة الدفع الافتراضية</p>
                                    <p className="font-bold text-gray-900 dark:text-white dir-ltr text-right">
                                        •••• {data.paymentMethods.find(pm => pm.isDefault)?.last4 || 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={handleCancelRequest}
                                className="px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
                            >
                                إلغاء الاشتراك
                            </button>
                            <button
                                onClick={() => setShowUpgradeModal(true)}
                                className="px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-bold shadow-lg shadow-violet-200 transition-all"
                            >
                                ترقية الباقة
                            </button>
                        </div>
                    </section>

                    {/* Payment Methods */}
                    <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                <CreditCard size={20} className="text-gray-400" /> طرق الدفع
                            </h3>
                            <button className="text-violet-600 text-sm font-bold flex items-center gap-1 hover:underline">
                                <Plus size={16} /> إضافة طريقة دفع
                            </button>
                        </div>
                        <div className="space-y-4">
                            {data.paymentMethods.map(pm => (
                                <div key={pm.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-violet-300 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-8 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
                                            {/* Mock Card Brand Icon */}
                                            <span className="font-bold text-xs uppercase text-gray-600 dark:text-gray-300">{pm.brand}</span>
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                <span className="dir-ltr">•••• {pm.last4}</span>
                                                {pm.isDefault && <span className="bg-gray-200 text-gray-600 text-[10px] px-1.5 py-0.5 rounded-full">الافتراضي</span>}
                                            </p>
                                            <p className="text-xs text-gray-500">تنتهي في {pm.expiryMonth}/{pm.expiryYear}</p>
                                        </div>
                                    </div>
                                    <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Invoices History */}
                <div className="lg:col-span-1">
                    <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 h-full">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                            <FileText size={20} className="text-gray-400" /> سجل الفواتير
                        </h3>
                        <div className="space-y-4">
                            {data.invoices.map(inv => (
                                <div key={inv.id} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors group">
                                    <div>
                                        <p className="font-bold text-gray-900 dark:text-white">{inv.amount} {inv.currency}</p>
                                        <p className="text-xs text-gray-500">{new Date(inv.date).toLocaleDateString()}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${inv.status === 'paid' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                            {inv.status}
                                        </span>
                                        <button className="text-gray-400 hover:text-violet-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Download size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            {/* Upgrade Modal */}
            <AnimatePresence>
                {showUpgradeModal && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setShowUpgradeModal(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 max-w-4xl w-full relative z-10 overflow-hidden"
                            dir="rtl"
                        >
                            <button
                                onClick={() => setShowUpgradeModal(false)}
                                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full dark:hover:bg-gray-800"
                            >
                                <AlertTriangle size={24} className="rotate-45 text-gray-400" /> {/* X icon hack */}
                            </button>

                            <div className="text-center mb-10">
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">اختر الباقة المناسبة لنموك</h2>
                                <p className="text-gray-500">قم بالترقية الآن واحصل على ميزات حصرية لتوسيع أعمالك.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {plans.map(plan => (
                                    <div
                                        key={plan.id}
                                        className={`border rounded-2xl p-6 relative flex flex-col ${plan.recommended ? 'border-violet-500 bg-violet-50/50 dark:bg-violet-900/10' : 'border-gray-200 dark:border-gray-700'}`}
                                    >
                                        {plan.recommended && (
                                            <span className="absolute -top-3 right-1/2 translate-x-1/2 bg-violet-600 text-white text-xs px-3 py-1 rounded-full font-bold">
                                                الأكثر شيوعاً
                                            </span>
                                        )}
                                        <h3 className="font-bold text-xl mb-2 text-gray-900 dark:text-white">{plan.name}</h3>
                                        <div className="mb-6">
                                            <span className="text-3xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                                            <span className="text-sm text-gray-500"> {plan.currency}/شهر</span>
                                        </div>
                                        <ul className="space-y-3 mb-8 flex-1">
                                            {plan.features.map((feat, i) => (
                                                <li key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                                                    <Check size={16} className="text-green-500 shrink-0" /> {feat}
                                                </li>
                                            ))}
                                        </ul>
                                        <button
                                            onClick={() => handleUpgrade(plan.id)}
                                            disabled={processing || currentPlan.id === plan.id}
                                            className={`w-full py-3 rounded-xl font-bold transition-all ${currentPlan.id === plan.id
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                : plan.recommended
                                                    ? 'bg-violet-600 text-white hover:bg-violet-700 shadow-lg shadow-violet-200'
                                                    : 'bg-gray-900 text-white hover:bg-gray-800'
                                                }`}
                                        >
                                            {processing && currentPlan.id !== plan.id ? 'جاري المعالجة...' : currentPlan.id === plan.id ? 'باقتك الحالية' : 'اختيار الباقة'}
                                        </button>
                                    </div>
                                ))}
                            </div>

                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Cancellation Survey Modal */}
            <AnimatePresence>
                {showCancelSurvey && (
                    <CancellationSurvey
                        onConfirm={handleSurveyConfirm}
                        onCancel={() => setShowCancelSurvey(false)}
                    />
                )}
            </AnimatePresence>


        </div>
    );
};
