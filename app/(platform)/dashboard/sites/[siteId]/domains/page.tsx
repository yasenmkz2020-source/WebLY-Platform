"use client";
import React, { useState } from 'react';
import { Globe, Mail, CheckCircle, AlertTriangle, Copy, Trash2, RefreshCw, Plus, ArrowRight, ShieldCheck, Server } from 'lucide-react';
import { toast } from 'sonner';

export default function DomainsPage({ params }: { params: { siteId: string } }) {
    // States: 'empty', 'pending', 'active'
    const [status, setStatus] = useState<'empty' | 'pending' | 'active'>('empty');
    const [domainInput, setDomainInput] = useState('');
    const [connectedDomain, setConnectedDomain] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);

    const handleConnect = () => {
        if (!domainInput) return;
        setConnectedDomain(domainInput);
        setStatus('pending');
        toast.success('تم إضافة النطاق، يرجى تحديث سجلات DNS.');
    };

    const handleVerify = () => {
        setIsVerifying(true);
        setTimeout(() => {
            setIsVerifying(false);
            // Randomly succeed or stay pending for demo
            const success = Math.random() > 0.5;
            if (success) {
                setStatus('active');
                toast.success('تم التحقق من النطاق بنجاح! موقعك نشط الآن.');
            } else {
                toast.warning('لم يتم التحقق بعد. تأكد من إعدادات DNS وحاول مرة أخرى.');
            }
        }, 2000);
    };

    const handleDisconnect = () => {
        if (confirm('هل أنت متأكد من إلغاء ربط النطاق؟ سيتوقف موقعك عن العمل.')) {
            setStatus('empty');
            setConnectedDomain('');
            setDomainInput('');
            toast.success('تم إلغاء ربط النطاق.');
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('تم النسخ للحافظة');
    };

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">إدارة النطاقات (Domains)</h1>
                <p className="text-slate-500">اربط نطاقك الخاص بموقعك لتظهر بمظهر احترافي أمام عملائك.</p>
            </div>

            {/* Main Domain Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                        <Globe className="text-violet-600" size={20} />
                        النطاق الرئيسي
                    </h2>
                    {status !== 'empty' && (
                        <StatusBadge status={status} />
                    )}
                </div>

                <div className="p-8">
                    {status === 'empty' ? (
                        <div className="max-w-md mx-auto text-center space-y-4 py-8">
                            <div className="w-16 h-16 bg-violet-50 text-violet-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Plus size={32} />
                            </div>
                            <h3 className="font-bold text-slate-900 text-lg">اربط نطاقك الخاص</h3>
                            <p className="text-slate-500 text-sm">أدخل اسم النطاق الذي تمتلكه (مثال: example.com) لربطه بموقعك الحالي.</p>

                            <div className="flex gap-2 mt-6">
                                <input
                                    type="text"
                                    value={domainInput}
                                    onChange={(e) => setDomainInput(e.target.value)}
                                    placeholder="www.yourbrand.ly"
                                    className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-left dir-ltr outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 transition-all"
                                />
                                <button
                                    onClick={handleConnect}
                                    disabled={!domainInput}
                                    className="bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    ربط النطاق
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {/* Connected Domain Header */}
                            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <div className="flex items-center gap-3">
                                    <Globe className="text-slate-400" size={24} />
                                    <span className="text-xl font-bold text-slate-800 dir-ltr">{connectedDomain}</span>
                                </div>
                                <button
                                    onClick={handleDisconnect}
                                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold"
                                >
                                    <Trash2 size={16} />
                                    إلغاء الربط
                                </button>
                            </div>

                            {/* Pending State Instructions */}
                            {status === 'pending' && (
                                <div className="animate-in slide-in-from-top-4 fade-in">
                                    <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg mb-6 flex items-start gap-3">
                                        <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={20} />
                                        <div>
                                            <h4 className="font-bold text-amber-800 text-sm">مطلوب إعداد سجلات DNS</h4>
                                            <p className="text-amber-700 text-sm mt-1">
                                                يرجى التوجه إلى مزود النطاق الخاص بك (GoDaddy, Namecheap, etc.) وإضافة السجلات التالية.
                                                <br />
                                                <span className="text-xs opacity-80">* قد يستغرق تحديث النطاق ما يصل إلى 48 ساعة عالمياً.</span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* DNS Table */}
                                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                                        <table className="w-full text-sm text-right">
                                            <thead className="bg-slate-50 text-slate-500 font-medium">
                                                <tr>
                                                    <th className="p-4">النوع (Type)</th>
                                                    <th className="p-4">الاسم (Name)</th>
                                                    <th className="p-4">القيمة (Value)</th>
                                                    <th className="p-4 w-20"></th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                <DNSRow type="A" name="@" value="76.76.21.21" onCopy={copyToClipboard} />
                                                <DNSRow type="CNAME" name="www" value="sites.webly.ly" onCopy={copyToClipboard} />
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="mt-6 flex justify-end">
                                        <button
                                            onClick={handleVerify}
                                            disabled={isVerifying}
                                            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-70"
                                        >
                                            {isVerifying ? <RefreshCw className="animate-spin" size={18} /> : <CheckCircle size={18} />}
                                            {isVerifying ? 'جاري التحقق...' : 'تحقق من الإعدادات'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Active State Success */}
                            {status === 'active' && (
                                <div className="text-center py-8 animate-in zoom-in fade-in">
                                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle size={40} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900">موقعك متصل وآمن!</h3>
                                    <p className="text-slate-500 mt-2">شهادة الحماية SSL مفعلة تلقائياً.</p>
                                    <a
                                        href={`https://${connectedDomain}`}
                                        target="_blank"
                                        className="inline-flex items-center gap-2 text-violet-600 font-bold mt-4 hover:underline"
                                    >
                                        زيارة الموقع <ArrowRight size={16} />
                                    </a>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Email Settings Section (Optional/Advanced) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                        <Mail className="text-violet-600" size={20} />
                        إعدادات البريد الإلكتروني (Sender Auth)
                    </h2>
                </div>
                <div className="p-6">
                    <p className="text-slate-500 text-sm mb-6">
                        لضمان وصول رسائل البريد الإلكتروني من موقعك (التأكيدات، الفواتير، التسويق) إلى صندوق الوارد للعملاء، يجب عليك تفويض Webly للإرسال نيابة عنك بإضافة سجلات SPF/DKIM.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="border border-slate-200 rounded-xl p-4 hover:border-violet-200 transition-colors cursor-pointer group">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform"><Plus size={20} /></div>
                                <span className="font-bold text-slate-700">Google Workspace</span>
                            </div>
                            <p className="text-xs text-slate-400">إضافة سجلات Gmail تلقائياً</p>
                        </div>
                        <div className="border border-slate-200 rounded-xl p-4 hover:border-violet-200 transition-colors cursor-pointer group">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-110 transition-transform"><Plus size={20} /></div>
                                <span className="font-bold text-slate-700">Zoho Mail</span>
                            </div>
                            <p className="text-xs text-slate-400">إضافة سجلات Zoho تلقائياً</p>
                        </div>
                    </div>

                    <div className="border border-slate-100 rounded-lg overflow-hidden bg-slate-50/50">
                        <table className="w-full text-sm text-right">
                            <thead className="text-slate-500 font-medium border-b border-slate-200">
                                <tr>
                                    <th className="p-3">النوع</th>
                                    <th className="p-3">الاسم</th>
                                    <th className="p-3">القيمة (مطلوبة للتوثيق)</th>
                                    <th className="w-16"></th>
                                </tr>
                            </thead>
                            <tbody>
                                <DNSRow type="TXT" name="@" value="v=spf1 include:mail.webly.ly ~all" onCopy={copyToClipboard} simple />
                                <DNSRow type="TXT" name="webly._domainkey" value="k=rsa; p=MIGfMA0GCSqGSIb3QE..." onCopy={copyToClipboard} simple />
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper Components
const StatusBadge = ({ status }: { status: string }) => {
    if (status === 'active') {
        return (
            <span className="flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
                <CheckCircle size={14} /> نشط (Active)
            </span>
        );
    }
    if (status === 'pending') {
        return (
            <span className="flex items-center gap-1.5 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold border border-amber-200">
                <RefreshCw size={14} className="animate-spin-slow" /> بانتظار التحقق
            </span>
        );
    }
    return null;
}

const DNSRow = ({ type, name, value, onCopy, simple }: any) => (
    <tr className="group hover:bg-slate-50/80 transition-colors">
        <td className={`p-4 font-mono font-bold text-slate-700 ${simple ? 'p-3 text-xs' : ''}`}>{type}</td>
        <td className={`p-4 font-mono text-slate-600 ${simple ? 'p-3 text-xs' : ''}`}>{name}</td>
        <td className={`p-4 font-mono text-slate-500 break-all dir-ltr text-left ${simple ? 'p-3 text-xs' : ''}`}>{value}</td>
        <td className="p-4 text-left">
            <button
                onClick={() => onCopy(value)}
                className="text-slate-300 hover:text-violet-600 p-2 rounded-lg hover:bg-violet-50 transition-all opacity-0 group-hover:opacity-100"
                title="نسخ"
            >
                <Copy size={16} />
            </button>
        </td>
    </tr>
)
