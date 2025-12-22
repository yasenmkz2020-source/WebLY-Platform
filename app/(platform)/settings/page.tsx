"use client";
import React, { useState } from 'react';
import { User, Globe, CreditCard, Plus, CheckCircle, ArrowLeft, Copy, Trash2, Clock, AlertCircle, Wallet } from 'lucide-react';
import { PaymentSettings } from '@/components/settings/PaymentSettings';

// Helper component for Copy Button
const CopyButton = ({ text }: { text: string }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-purple-600 transition-colors"
            title="نسخ"
        >
            {copied ? <CheckCircle size={16} className="text-green-500" /> : <Copy size={16} />}
        </button>
    );
};

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('profile');
    const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);

    // Domain Wizard State
    const [domainStep, setDomainStep] = useState(1);
    const [domainName, setDomainName] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);

    // Mock Domains Data
    const mockDomains = [
        { id: 1, name: 'store.webly.ly', status: 'verified' },
        { id: 2, name: 'new-shop.com', status: 'pending' },
        { id: 3, name: 'failed-domain.net', status: 'failed' },
    ];

    const handleUpgrade = () => {
        alert("جاري تحويلك إلى بوابة الدفع الآمنة...");
        // Simulate payment redirect
    };

    const handleDomainNext = () => {
        if (!domainName) return;
        // Simple domain validation could go here
        setDomainStep(2);
    };

    const handleDomainVerify = () => {
        setIsVerifying(true);
        // Simulate API check
        setTimeout(() => {
            setIsVerifying(false);
            setIsDomainModalOpen(false);
            setDomainStep(1);
            setDomainName('');
            // in a real app, you'd add the domain to the list here
        }, 1500);
    };

    const getHostName = (domain: string) => {
        const parts = domain.split('.');
        if (parts.length > 2) {
            return parts[0]; // e.g. 'shop' from shop.site.com
        }
        return '@'; // e.g. site.com
    };

    return (
        <div className="max-w-5xl mx-auto rtl" dir="rtl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800 mb-2">إعدادات الحساب</h1>
                <p className="text-slate-500">قم بإدارة ملفك الشخصي، النطاقات، وخطة الاشتراك الخاصة بك.</p>
            </div>

            {/* Tabs Navigation */}
            <div className="flex gap-8 border-b border-slate-200 mb-8">
                {[
                    { id: 'profile', label: 'الملف الشخصي', icon: User },
                    { id: 'domains', label: 'النطاقات', icon: Globe },
                    { id: 'payments', label: 'بوابات الدفع', icon: Wallet },
                    { id: 'billing', label: 'خطة الاشتراك', icon: CreditCard },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === tab.id
                            ? 'border-purple-600 text-purple-600'
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">

                {/* PROFILE TAB */}
                {activeTab === 'profile' && (
                    <div className="max-w-xl space-y-6">
                        <div className="flex items-center gap-6 mb-8">
                            <div className="w-20 h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-2xl font-bold border-4 border-white shadow-md">
                                YA
                            </div>
                            <button className="text-sm font-bold text-purple-600 hover:underline">تغيير الصورة</button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">الاسم الكامل</label>
                                <input type="text" defaultValue="Yasin" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">البريد الإلكتروني</label>
                                <input type="email" defaultValue="yasin@example.com" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed" disabled />
                            </div>
                        </div>
                        <button className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all">حفظ التغييرات</button>
                    </div>
                )}

                {/* DOMAINS TAB */}
                {activeTab === 'domains' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="font-bold text-slate-800">النطاقات المربوطة</h3>
                                <p className="text-sm text-slate-500">استخدم نطاقاتك الخاصة لتعزيز علامتك التجارية.</p>
                            </div>
                            <button
                                onClick={() => { setIsDomainModalOpen(true); setDomainStep(1); }}
                                className="flex items-center gap-2 text-purple-600 font-bold hover:bg-purple-50 px-4 py-2 rounded-lg transition-all"
                            >
                                <Plus size={18} />
                                <span>ربط نطاق جديد</span>
                            </button>
                        </div>
                        <div className="space-y-3">
                            <div className="space-y-3">
                                {mockDomains.map((domain) => (
                                    <div key={domain.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg group hover:bg-slate-50 transition-all">
                                        <div className="flex items-center gap-3">

                                            {/* Status Badge */}
                                            {domain.status === 'verified' && (
                                                <div className="flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                                                    <CheckCircle size={14} />
                                                    <span>نشط</span>
                                                </div>
                                            )}
                                            {domain.status === 'pending' && (
                                                <div className="flex items-center gap-1.5 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold">
                                                    <Clock size={14} />
                                                    <span>قيد التحقق</span>
                                                </div>
                                            )}
                                            {domain.status === 'failed' && (
                                                <div className="flex items-center gap-1.5 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">
                                                    <AlertCircle size={14} />
                                                    <span>فشل</span>
                                                </div>
                                            )}

                                            <span className="font-bold text-slate-700 text-sm">{domain.name}</span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => {
                                                    if (confirm(`هل أنت متأكد من حذف النطاق ${domain.name}؟`)) {
                                                        alert('Deleting domain...');
                                                    }
                                                }}
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                                title="حذف النطاق"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* BILLING TAB */}
                {activeTab === 'billing' && (
                    <div className="space-y-8">
                        <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 flex justify-between items-center">
                            <div>
                                <span className="text-xs font-bold text-purple-600 uppercase tracking-widest">خطتك الحالية</span>
                                <h3 className="text-2xl font-bold text-slate-800 mt-1">WebLY Pro</h3>
                                <p className="text-slate-500 text-sm mt-1">لديك حق الوصول الكامل إلى كافة المميزات المتقدمة.</p>
                            </div>
                            <button
                                onClick={handleUpgrade}
                                className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 shadow-lg shadow-purple-200 transition-all transform hover:scale-105"
                            >
                                ترقية الخطة
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                                { label: 'الأقماع', used: 3, total: 10, unit: 'أقماع' },
                                { label: 'المشاهدات', used: 450, total: '∞', unit: 'مشاهدة' },
                                { label: 'العملاء', used: 120, total: 500, unit: 'عميل' },
                            ].map((stat) => (
                                <div key={stat.label} className="p-4 border border-slate-100 rounded-xl">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-xs font-bold text-slate-500">{stat.label}</span>
                                        <span className="text-xs font-bold text-purple-600">{stat.used} / {stat.total}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="bg-purple-600 h-full transition-all duration-1000"
                                            style={{ width: stat.total === '∞' ? '100%' : `${(stat.used / (stat.total as number)) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* PAYMENTS TAB */}
                {activeTab === 'payments' && (
                    <PaymentSettings />
                )}
            </div>

            {/* DOMAIN MODAL */}
            {isDomainModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in duration-200 text-right">

                        {/* Modal Header */}
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                                <Globe size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">
                                    {domainStep === 1 ? 'إضافة نطاق مخصص' : 'إعداد سجلات DNS'}
                                </h3>
                                <p className="text-slate-500 text-sm">
                                    {domainStep === 1 ? 'أدخل اسم النطاق الذي تريد ربطه' : 'قم بإضافة السجل التالي في مزود النطاق الخاص بك'}
                                </p>
                            </div>
                        </div>

                        {/* STEP 1: INPUT */}
                        {domainStep === 1 && (
                            <div className="space-y-6">
                                <div>
                                    <input
                                        type="text"
                                        placeholder="مثال: mydomain.com"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none text-left font-medium"
                                        dir="ltr"
                                        value={domainName}
                                        onChange={(e) => setDomainName(e.target.value)}
                                        autoFocus
                                    />
                                    <p className="text-xs text-slate-400 mt-2 mx-1">
                                        تأكد من أنك تملك هذا النطاق ولديك حق الوصول لإعدادات DNS.
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleDomainNext}
                                        disabled={!domainName}
                                        className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        التالي
                                        <ArrowLeft size={18} />
                                    </button>
                                    <button onClick={() => setIsDomainModalOpen(false)} className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all">إلغاء</button>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: DNS CONFIG */}
                        {domainStep === 2 && (
                            <div className="space-y-6">
                                <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                                    <table className="w-full text-sm text-right">
                                        <thead className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200">
                                            <tr>
                                                <th className="p-3">النوع</th>
                                                <th className="p-3">الاسم (Host)</th>
                                                <th className="p-3">القيمة (Value)</th>
                                                <th className="p-3 w-10"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 text-slate-800">
                                            <tr>
                                                <td className="p-3 font-mono font-bold">CNAME</td>
                                                <td className="p-3 font-mono" dir="ltr">{getHostName(domainName)}</td>
                                                <td className="p-3 font-mono text-purple-600" dir="ltr">proxy.webly.ly</td>
                                                <td className="p-3 text-center">
                                                    <CopyButton text={`CNAME ${getHostName(domainName)} proxy.webly.ly`} />
                                                    {/* In reality usually just copying the Value is what's needed, let's just copy value? 
                                                        Request said 'Copy buttons' (plural) potentially for each cell? 
                                                        Table design usually implies separate copies. 
                                                        Let's just put copy on the Value as it's the complex part?
                                                        Or maybe the row has copy action?
                                                        The prompt said: "3 columns and 'Copy' buttons". Plural.
                                                        I'll add copy for Host and Value mainly.
                                                    */}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* Better Table Layout for Copying individual fields if required, but standard table is requested. 
                                    Let's refine the table to allow copying Host and Value separately.
                                */}
                                <div className="grid grid-cols-1 gap-3">
                                    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-500 font-bold uppercase">النوع (Type)</span>
                                            <span className="font-mono font-bold text-slate-800">CNAME</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-500 font-bold uppercase">الاسم (Host)</span>
                                            <span className="font-mono font-bold text-slate-800 dir-ltr text-right">{getHostName(domainName)}</span>
                                        </div>
                                        <CopyButton text={getHostName(domainName)} />
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-500 font-bold uppercase">القيمة (Value)</span>
                                            <span className="font-mono font-bold text-purple-600 dir-ltr text-right">proxy.webly.ly</span>
                                        </div>
                                        <CopyButton text="proxy.webly.ly" />
                                    </div>
                                </div>
                                <p className="text-xs text-slate-400 text-center leading-relaxed">
                                    قد يستغرق تحديث DNS ما يصل إلى 48 ساعة، ولكن عادةً ما يتم في غضون دقائق.
                                </p>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        onClick={handleDomainVerify}
                                        disabled={isVerifying}
                                        className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
                                    >
                                        {isVerifying ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-b-white rounded-full animate-spin" />
                                                جاري التحقق...
                                            </>
                                        ) : (
                                            <>
                                                تحقق من الاتصال
                                                <CheckCircle size={18} />
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => setDomainStep(1)}
                                        className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all"
                                    >
                                        السابق
                                    </button>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            )}
        </div>
    );
}
