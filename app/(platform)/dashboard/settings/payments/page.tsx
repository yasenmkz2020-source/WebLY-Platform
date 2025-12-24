"use client";
import React, { useState } from 'react';
import { CreditCard, Banknote, Building, Save, AlertCircle, Copy, CheckCircle, Upload } from 'lucide-react';
import { toast } from 'sonner';

export default function PaymentSettingsPage() {
    const [codEnabled, setCodEnabled] = useState(true);
    const [posEnabled, setPosEnabled] = useState(false);
    const [bankEnabled, setBankEnabled] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = () => {
        setIsSaving(true);
        // Simulate API call
        setTimeout(() => {
            setIsSaving(false);
            toast.success('تم حفظ إعدادات الدفع بنجاح');
            // In a real app, this would update the global state or Context which LaunchChecklist observes
        }, 1500);
    };

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">إعدادات الدفع</h1>
                    <p className="text-slate-500">اختر كيف تريد استقبال المدفوعات من عملائك.</p>
                </div>
            </div>

            {/* Section A: Manual / COD */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                        <Banknote size={20} />
                    </div>
                    <h2 className="font-bold text-lg text-slate-800">الدفع اليدوي / عند الاستلام</h2>
                </div>
                <div className="p-6 space-y-6">
                    {/* Toggle COD */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-slate-800">الدفع نقداً عند الاستلام (COD)</h3>
                            <p className="text-sm text-slate-500">اسمح للعملاء بالدفع للكابتن عند استلام الطلب.</p>
                        </div>
                        <Toggle checked={codEnabled} onChange={setCodEnabled} />
                    </div>

                    <hr className="border-slate-100" />

                    {/* Toggle POS */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-slate-800">الدفع عبر جهاز نقاط البيع (POS)</h3>
                            <p className="text-sm text-slate-500">تمكين خيار الدفع بالبطاقة المصرفية عند التوصيل (تداول/سداد).</p>
                        </div>
                        <Toggle checked={posEnabled} onChange={setPosEnabled} />
                    </div>

                    {/* Instructions */}
                    <div className="pt-2">
                        <label className="block text-sm font-bold text-slate-700 mb-2">تعليمات الدفع (تظهر للعميل)</label>
                        <textarea
                            className="w-full border border-slate-300 rounded-xl p-3 text-sm min-h-[100px] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 transition-all placeholder:text-slate-400"
                            placeholder="مثال: يرجى تحضير المبلغ المطبوع على الفاتورة. نقبل التداول عبر بطاقات المصرف التجاري."
                        ></textarea>
                    </div>
                </div>
            </div>

            {/* Section B: Bank Transfer */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                        <Building size={20} />
                    </div>
                    <h2 className="font-bold text-lg text-slate-800">التحويل المصرفي</h2>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="font-bold text-slate-800">تفعيل التحويل المصرفي</h3>
                            <p className="text-sm text-slate-500">عرض بيانات حسابك البنكي للعملاء لإتمام التحويل.</p>
                        </div>
                        <Toggle checked={bankEnabled} onChange={setBankEnabled} />
                    </div>

                    {bankEnabled && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2">
                            <Input label="اسم المصرف" placeholder="مصرف الجمهورية" />
                            <Input label="اسم صاحب الحساب" placeholder="شركة الرواد للتقنية" />
                            <Input label="رقم الحساب / IBAN" placeholder="LY00000000000000000" dir="ltr" />
                            <Input label="رمز السويفت (SWIFT)" placeholder="JUMHLYT..." dir="ltr" />

                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-slate-700 mb-2">رمز QR (اختياري)</label>
                                <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:border-violet-500 hover:bg-violet-50 transition-all cursor-pointer">
                                    <Upload size={32} className="mb-2" />
                                    <p className="text-sm">اضغط لرفع صورة الـ QR Code الخاصة بتطبيق المصرف</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Section C: Online Payment (Coming Soon) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden opacity-75">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="w-10 h-10 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center">
                        <CreditCard size={20} />
                    </div>
                    <div className="flex items-center gap-3">
                        <h2 className="font-bold text-lg text-slate-800">الدفع الإلكتروني</h2>
                        <span className="bg-violet-100 text-violet-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-violet-200">قريباً</span>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {['Stripe', 'PayPal', 'Tadawul'].map(provider => (
                            <div key={provider} className="border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 grayscale opacity-60 cursor-not-allowed">
                                <div className="w-12 h-12 bg-slate-100 rounded-lg mb-2"></div>
                                <span className="font-bold text-slate-500">{provider}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-center text-slate-400 text-sm mt-6">
                        نعمل حالياً على ربط بوابات الدفع الإلكتروني المحلية والعالمية. سيتم إشعارك فور توفرها.
                    </p>
                </div>
            </div>

            {/* Sticky Save Button */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-50 md:pl-64">
                <div className="max-w-4xl mx-auto flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2 transition-all disabled:opacity-70"
                    >
                        <Save size={18} />
                        {isSaving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// -------------------
// Helper Components
// -------------------

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
        onClick={() => onChange(!checked)}
        className={`w-12 h-6 rounded-full transition-colors relative ${checked ? 'bg-violet-600' : 'bg-slate-300'}`}
    >
        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform shadow-sm ${checked ? 'left-1' : 'right-1'}`}></div>
    </button>
);

const Input = ({ label, placeholder, dir = 'rtl' }: any) => (
    <div>
        <label className="block text-sm font-bold text-slate-700 mb-2">{label}</label>
        <input
            type="text"
            dir={dir}
            placeholder={placeholder}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 transition-all placeholder:text-slate-400"
        />
    </div>
);
