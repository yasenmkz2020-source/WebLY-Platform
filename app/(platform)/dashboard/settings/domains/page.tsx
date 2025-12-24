"use client";
import React, { useState } from 'react';
import { Globe, Plus, Trash2, CheckCircle, AlertTriangle, Copy, RefreshCw, X, Search, MoreHorizontal, ArrowRight, Layout, Filter } from 'lucide-react';
import { toast } from 'sonner';

// Interfaces
interface Domain {
    id: string;
    name: string;
    status: 'pending' | 'active';
    assignedTo: {
        type: 'site' | 'funnel' | 'unassigned';
        name?: string;
        id?: string;
    };
    addedAt: Date;
    dnsRecords?: {
        aRecord: string;
        cname: string;
    };
}

export default function DomainsSettingsPage() {
    // State
    const [domains, setDomains] = useState<Domain[]>([
        {
            id: '1',
            name: 'www.mybrand.ly',
            status: 'active',
            assignedTo: { type: 'site', name: 'My Main Store' },
            addedAt: new Date('2024-01-15'),
            dnsRecords: { aRecord: '76.76.21.21', cname: 'sites.webly.ly' }
        },
        {
            id: '2',
            name: 'funnel.offer.com',
            status: 'pending',
            assignedTo: { type: 'funnel', name: 'Black Friday Funnel' },
            addedAt: new Date(Date.now()),
            dnsRecords: { aRecord: '76.76.21.21', cname: 'sites.webly.ly' }
        }
    ]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newDomainInput, setNewDomainInput] = useState('');
    const [expandedDomainId, setExpandedDomainId] = useState<string | null>(null);
    const [verifyingId, setVerifyingId] = useState<string | null>(null);

    // Handlers
    const handleAddDomain = () => {
        if (!newDomainInput) return;

        // Basic validation
        const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9](?:\.[a-zA-Z]{2,})+$/;
        if (!domainRegex.test(newDomainInput)) {
            toast.error('يرجى إدخال اسم نطاق صحيح');
            return;
        }

        const newDomain: Domain = {
            id: Math.random().toString(36).substr(2, 9),
            name: newDomainInput,
            status: 'pending',
            assignedTo: { type: 'unassigned' },
            addedAt: new Date(),
            dnsRecords: { aRecord: '76.76.21.21', cname: 'sites.webly.ly' }
        };

        setDomains([newDomain, ...domains]);
        setNewDomainInput('');
        setIsAddModalOpen(false);
        setExpandedDomainId(newDomain.id); // Auto expand to show DNS settings
        toast.success('تم إضافة النطاق بنجاح');
    };

    const handleDelete = (id: string) => {
        if (confirm('هل أنت متأكد من حذف هذا النطاق؟')) {
            setDomains(domains.filter(d => d.id !== id));
            toast.success('تم حذف النطاق');
        }
    };

    const handleVerify = (id: string) => {
        setVerifyingId(id);
        // Simulate API call
        setTimeout(() => {
            setVerifyingId(null);
            const success = Math.random() > 0.4; // 60% chance of success for demo
            if (success) {
                setDomains(prev => prev.map(d => d.id === id ? { ...d, status: 'active' } : d));
                toast.success('تم التحقق من النطاق بنجاح!');
            } else {
                toast.warning('لم يتم التحقق بعد. تأكد من إعدادات DNS.');
            }
        }, 2000);
    };

    const toggleExpand = (id: string) => {
        setExpandedDomainId(expandedDomainId === id ? null : id);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('تم النسخ للحافظة');
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 dir-rtl">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2 font-display">إدارة النطاقات</h1>
                    <p className="text-slate-500 text-lg">قم بربط نطاقاتك الخاصة لاستخدامها في المواقع والأقماع.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-violet-500/20 transition-all hover:-translate-y-0.5"
                >
                    <Plus size={20} />
                    إضافة نطاق
                </button>
            </div>

            {/* Content Card */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                {/* Toolbar */}
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="بحث عن نطاق..."
                            className="w-full pl-4 pr-10 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
                            <Filter size={18} />
                        </button>
                    </div>
                </div>

                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 p-4 bg-slate-50/80 border-b border-slate-100 text-sm font-bold text-slate-500">
                    <div className="col-span-5 md:col-span-4">النطاق</div>
                    <div className="col-span-3 md:col-span-2 text-center">الحالة</div>
                    <div className="col-span-4 md:col-span-4 hidden md:block">مرتبط بـ</div>
                    <div className="col-span-2 text-left">إجراءات</div>
                </div>

                {/* Domain List */}
                <div className="divide-y divide-slate-100">
                    {domains.length === 0 ? (
                        <div className="p-12 text-center text-slate-400">
                            <Globe size={48} className="mx-auto mb-4 opacity-20" />
                            <p>لا توجد نطاقات مضافة بعد.</p>
                        </div>
                    ) : (
                        domains.map(domain => (
                            <div key={domain.id} className="group bg-white hover:bg-slate-50/50 transition-colors">
                                {/* Main Row */}
                                <div className="grid grid-cols-12 gap-4 p-4 items-center">
                                    {/* Domain Name */}
                                    <div className="col-span-5 md:col-span-4 flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${domain.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
                                            <Globe size={20} />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-slate-800 dir-ltr text-right truncate" title={domain.name}>{domain.name}</h3>
                                            <p className="text-xs text-slate-400">تمت الإضافة: {domain.addedAt.toLocaleDateString('ar-EG')}</p>
                                        </div>
                                    </div>

                                    {/* Status */}
                                    <div className="col-span-3 md:col-span-2 flex justify-center">
                                        <StatusBadge status={domain.status} />
                                    </div>

                                    {/* Assigned To */}
                                    <div className="col-span-4 md:col-span-4 hidden md:flex items-center gap-2">
                                        {domain.assignedTo.type === 'unassigned' ? (
                                            <span className="text-slate-400 text-sm italic flex items-center gap-1">
                                                <AlertTriangle size={14} /> غير مرتبط
                                            </span>
                                        ) : (
                                            <div className="flex items-center gap-2 text-sm text-slate-700 bg-slate-100 px-3 py-1.5 rounded-full">
                                                {domain.assignedTo.type === 'site' ? <Layout size={14} /> : <Filter size={14} />}
                                                <span className="truncate max-w-[150px]">{domain.assignedTo.name}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="col-span-2 col-start-11 flex items-center justify-end gap-2">
                                        {domain.status === 'pending' && (
                                            <button
                                                onClick={() => handleVerify(domain.id)}
                                                disabled={verifyingId === domain.id}
                                                className="hidden md:flex items-center gap-1.5 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-70"
                                            >
                                                {verifyingId === domain.id ? <RefreshCw size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                                                تحقق
                                            </button>
                                        )}
                                        {domain.status === 'pending' && (
                                            <button
                                                onClick={() => toggleExpand(domain.id)}
                                                className={`text-slate-400 hover:text-violet-600 p-2 rounded-lg transition-colors ${expandedDomainId === domain.id ? 'text-violet-600 bg-violet-50' : ''}`}
                                                title="إعدادات DNS"
                                            >
                                                <ArrowRight size={18} className={`transition-transform duration-300 ${expandedDomainId === domain.id ? '-rotate-90' : 'rotate-90 md:rotate-180'}`} />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(domain.id)}
                                            className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                                            title="حذف"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded DNS Settings */}
                                {expandedDomainId === domain.id && (
                                    <div className="border-t border-slate-100 bg-slate-50/50 p-6 animate-in slide-in-from-top-2 duration-200">
                                        <div className="max-w-3xl mx-auto">
                                            <div className="flex items-start gap-4 mb-6 bg-amber-50 border border-amber-100 p-4 rounded-xl">
                                                <div className="bg-amber-100 text-amber-600 p-2 rounded-lg shrink-0">
                                                    <AlertTriangle size={20} />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-amber-800 mb-1">إعدادات DNS مطلوبة</h4>
                                                    <p className="text-sm text-amber-700 leading-relaxed">
                                                        لتفعيل النطاق <strong>{domain.name}</strong>، يرجى إضافة السجلات التالية في لوحة تحكم مزود النطاق الخاص بك.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                                <table className="w-full text-sm text-right">
                                                    <thead className="bg-slate-50 text-slate-500 font-medium">
                                                        <tr>
                                                            <th className="p-4">النوع (Type)</th>
                                                            <th className="p-4">الاسم (Name)</th>
                                                            <th className="p-4">القيمة (Value)</th>
                                                            <th className="p-4 w-16"></th>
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
                                                    onClick={() => handleVerify(domain.id)}
                                                    disabled={verifyingId === domain.id}
                                                    className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-70 shadow-lg shadow-slate-900/10"
                                                >
                                                    {verifyingId === domain.id ? <RefreshCw className="animate-spin" size={18} /> : <CheckCircle size={18} />}
                                                    {verifyingId === domain.id ? 'جاري التحقق...' : 'تحقق من الإعدادات'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Add Domain Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 relative animate-in zoom-in-95 duration-200">
                        <button
                            onClick={() => setIsAddModalOpen(false)}
                            className="absolute left-4 top-4 text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-violet-50 text-violet-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Plus size={32} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">إضافة نطاق جديد</h2>
                            <p className="text-slate-500 text-sm mt-1">أدخل اسم النطاق الذي تملكه لربطه بالنظام.</p>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1.5">اسم النطاق</label>
                                <input
                                    type="text"
                                    value={newDomainInput}
                                    onChange={(e) => setNewDomainInput(e.target.value)}
                                    placeholder="example.com"
                                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-left dir-ltr outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 transition-all"
                                    autoFocus
                                />
                            </div>

                            <button
                                onClick={handleAddDomain}
                                disabled={!newDomainInput}
                                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <Plus size={20} />
                                إضافة النطاق
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Subcomponents
const StatusBadge = ({ status }: { status: 'active' | 'pending' }) => {
    if (status === 'active') {
        return (
            <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
                <CheckCircle size={14} /> نشط
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold border border-amber-200">
            <RefreshCw size={14} className="animate-spin-slow" /> بانتظار التحقق
        </span>
    );
};

const DNSRow = ({ type, name, value, onCopy }: any) => (
    <tr className="group hover:bg-slate-50/80 transition-colors">
        <td className="p-4 font-mono font-bold text-slate-700">{type}</td>
        <td className="p-4 font-mono text-slate-600">{name}</td>
        <td className="p-4 font-mono text-slate-500 break-all dir-ltr text-left select-all">{value}</td>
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
);
