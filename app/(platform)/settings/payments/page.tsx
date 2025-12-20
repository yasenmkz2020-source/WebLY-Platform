"use client";
import React, { useState } from 'react';
import { CreditCard, Save } from 'lucide-react';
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

    const [isSavingStripe, setIsSavingStripe] = useState(false);
    const [isSavingPaypal, setIsSavingPaypal] = useState(false);

    const handleSaveStripe = async () => {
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
        <div className="max-w-4xl mx-auto p-4 rtl" dir="rtl">
            <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                <CreditCard className="text-purple-600" size={32} />
                إعدادات بوابات الدفع
            </h1>

            {/* Stripe Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 mb-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800">إعدادات Stripe</h2>
                    <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-sm font-bold">Stripe</div>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">المفتاح القابل للنشر (Publishable Key)</label>
                        <input
                            type="text"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none font-mono text-sm text-left"
                            dir="ltr"
                            placeholder="pk_test_..."
                            value={stripeConfig.publishableKey}
                            onChange={(e) => setStripeConfig({ ...stripeConfig, publishableKey: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">المفتاح السري (Secret Key)</label>
                        <input
                            type="password"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none font-mono text-sm text-left"
                            dir="ltr"
                            placeholder="sk_test_..."
                            value={stripeConfig.secretKey}
                            onChange={(e) => setStripeConfig({ ...stripeConfig, secretKey: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={handleSaveStripe}
                            disabled={isSavingStripe}
                            className="flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-purple-700 transition-all disabled:opacity-70"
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
            </div>

            {/* PayPal Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800">إعدادات PayPal</h2>
                    <div className="bg-blue-900 text-white px-3 py-1 rounded-lg text-sm font-bold">PayPal</div>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">معرف العميل (Client ID)</label>
                        <input
                            type="text"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none font-mono text-sm text-left"
                            dir="ltr"
                            placeholder="Enter Client ID"
                            value={paypalConfig.clientId}
                            onChange={(e) => setPaypalConfig({ ...paypalConfig, clientId: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">المفتاح السري (Secret Key)</label>
                        <input
                            type="password"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none font-mono text-sm text-left"
                            dir="ltr"
                            placeholder="Enter Secret Key"
                            value={paypalConfig.secretKey}
                            onChange={(e) => setPaypalConfig({ ...paypalConfig, secretKey: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={handleSavePaypal}
                            disabled={isSavingPaypal}
                            className="flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-purple-700 transition-all disabled:opacity-70"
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
