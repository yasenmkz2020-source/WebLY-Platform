"use client";
import React, { useState } from 'react';
import { CreditCard, Save, Eye, EyeOff, Wallet, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { paymentService } from '@/services/paymentService'; // Adjust path as needed

export default function PaymentSettingsPage() {
    const [stripeConfig, setStripeConfig] = useState({
        publishableKey: '',
        secretKey: ''
    });

    const [paypalConfig, setPaypalConfig] = useState({
        clientId: '',
        secretKey: ''
    });

    // Visibility State
    const [showStripeKey, setShowStripeKey] = useState(false);
    const [showPaypalKey, setShowPaypalKey] = useState(false);

    const [isSavingStripe, setIsSavingStripe] = useState(false);
    const [isSavingPaypal, setIsSavingPaypal] = useState(false);

    const handleSaveStripe = async () => {
        // Validation
        if (!stripeConfig.publishableKey || !stripeConfig.secretKey) {
            toast.error('يرجى ملء جميع حقول Stripe المطلوبة');
            return;
        }

        setIsSavingStripe(true);
        try {
            await paymentService.saveStripeSettings(stripeConfig);
            toast.success('تم حفظ إعدادات Stripe بنجاح');
        } catch (error) {
            toast.error('حدث خطأ أثناء حفظ إعدادات Stripe');
        } finally {
            setIsSavingStripe(false);
        }
    };

    const handleSavePaypal = async () => {
        // Validation
        if (!paypalConfig.clientId || !paypalConfig.secretKey) {
            toast.error('يرجى ملء جميع حقول PayPal المطلوبة');
            return;
        }

        setIsSavingPaypal(true);
        try {
            await paymentService.savePaypalSettings(paypalConfig);
            toast.success('تم حفظ إعدادات PayPal بنجاح');
        } catch (error) {
            toast.error('حدث خطأ أثناء حفظ إعدادات PayPal');
        } finally {
            setIsSavingPaypal(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 rtl" dir="rtl">
            <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                <CreditCard className="text-purple-600" size={32} />
                إعدادات بوابات الدفع
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Stripe Section */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 h-full flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <CreditCard size={24} className="text-[#635BFF]" />
                                إعدادات Stripe
                            </h2>
                            <span className="bg-[#635BFF]/10 text-[#635BFF] px-3 py-1 rounded-lg text-sm font-bold">Stripe</span>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">المفتاح القابل للنشر (Publishable Key)</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#635BFF] outline-none font-mono text-sm text-left transition-all"
                                    dir="ltr"
                                    placeholder="pk_test_..."
                                    value={stripeConfig.publishableKey}
                                    onChange={(e) => setStripeConfig({ ...stripeConfig, publishableKey: e.target.value })}
                                />
                                {!stripeConfig.publishableKey && (
                                    <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                                        <AlertCircle size={12} />
                                        هذا الحقل مطلوب
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">المفتاح السري (Secret Key)</label>
                                <div className="relative">
                                    <input
                                        type={showStripeKey ? "text" : "password"}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#635BFF] outline-none font-mono text-sm text-left transition-all"
                                        dir="ltr"
                                        placeholder="sk_test_..."
                                        value={stripeConfig.secretKey}
                                        onChange={(e) => setStripeConfig({ ...stripeConfig, secretKey: e.target.value })}
                                    />
                                    <button
                                        onClick={() => setShowStripeKey(!showStripeKey)}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                                    >
                                        {showStripeKey ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {!stripeConfig.secretKey && (
                                    <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                                        <AlertCircle size={12} />
                                        هذا الحقل مطلوب
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end mt-8 pt-6 border-t border-slate-50">
                        <button
                            onClick={handleSaveStripe}
                            disabled={isSavingStripe}
                            className="flex items-center gap-2 bg-[#635BFF] hover:bg-[#544DCB] text-white px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-70 shadow-lg shadow-[#635BFF]/20"
                        >
                            {isSavingStripe ? 'جاري الحفظ...' : (
                                <>
                                    <Save size={18} />
                                    حفظ الإعدادات
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* PayPal Section */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 h-full flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <Wallet size={24} className="text-[#003087]" />
                                إعدادات PayPal
                            </h2>
                            <span className="bg-[#003087]/10 text-[#003087] px-3 py-1 rounded-lg text-sm font-bold">PayPal</span>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">معرف العميل (Client ID)</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#003087] outline-none font-mono text-sm text-left transition-all"
                                    dir="ltr"
                                    placeholder="Enter Client ID"
                                    value={paypalConfig.clientId}
                                    onChange={(e) => setPaypalConfig({ ...paypalConfig, clientId: e.target.value })}
                                />
                                {!paypalConfig.clientId && (
                                    <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                                        <AlertCircle size={12} />
                                        هذا الحقل مطلوب
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">المفتاح السري (Secret Key)</label>
                                <div className="relative">
                                    <input
                                        type={showPaypalKey ? "text" : "password"}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#003087] outline-none font-mono text-sm text-left transition-all"
                                        dir="ltr"
                                        placeholder="Enter Secret Key"
                                        value={paypalConfig.secretKey}
                                        onChange={(e) => setPaypalConfig({ ...paypalConfig, secretKey: e.target.value })}
                                    />
                                    <button
                                        onClick={() => setShowPaypalKey(!showPaypalKey)}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                                    >
                                        {showPaypalKey ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {!paypalConfig.secretKey && (
                                    <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                                        <AlertCircle size={12} />
                                        هذا الحقل مطلوب
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end mt-8 pt-6 border-t border-slate-50">
                        <button
                            onClick={handleSavePaypal}
                            disabled={isSavingPaypal}
                            className="flex items-center gap-2 bg-[#003087] hover:bg-[#002366] text-white px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-70 shadow-lg shadow-[#003087]/20"
                        >
                            {isSavingPaypal ? 'جاري الحفظ...' : (
                                <>
                                    <Save size={18} />
                                    حفظ الإعدادات
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
