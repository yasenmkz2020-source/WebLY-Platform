"use client";
import React, { useState } from 'react';
import { Globe, Link as LinkIcon, ExternalLink, Check, AlertCircle, Settings } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Domain {
    id: string | number;
    name: string; // or host
    verified?: boolean;
    isPrimary?: boolean;
    type?: string;
}

interface DomainTabProps {
    availableDomains: Domain[];
    currentDomain?: string;
    currentPath?: string;
    onSave?: (fullUrl: string, domain: string, path: string) => Promise<void>;
}

export const DomainTab: React.FC<DomainTabProps> = ({ availableDomains = [], currentDomain, currentPath = '', onSave }) => {
    // Determine initial selected domain from the passed full domain or default
    const [selectedDomain, setSelectedDomain] = useState(currentDomain || (availableDomains.length > 0 ? availableDomains[0].name : ''));
    const [path, setPath] = useState(currentPath || 'offer');
    const [isSaving, setIsSaving] = useState(false);

    const fullUrl = `https://${selectedDomain}/${path.replace(/^\/+/, '')}`;

    const handleSave = async () => {
        setIsSaving(true);
        try {
            if (onSave) {
                await onSave(fullUrl, selectedDomain, path);
            }
            toast.success('تم تحديث إعدادات النطاق بنجاح');
        } catch (e) {
            toast.error('حدث خطأ أثناء الحفظ');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 text-right" dir="rtl">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <Globe size={20} className="text-purple-600" />
                    إعدادات النطاق والمسار
                </h2>

                {/* Domain Selector & Path */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {/* Domain Select */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-2">اختر النطاق</label>
                        {availableDomains.length > 0 ? (
                            <div className="relative">
                                <select
                                    value={selectedDomain}
                                    onChange={(e) => setSelectedDomain(e.target.value)}
                                    className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-purple-500 focus:border-purple-500 block p-3 pr-10 outline-none transition-all dir-ltr text-left"
                                >
                                    {availableDomains.map((domain) => (
                                        <option key={domain.id} value={domain.name}>
                                            {domain.name} {domain.isPrimary ? '(افتراضي)' : ''}
                                        </option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 bg-slate-100 rounded-r-xl border-l border-slate-200">
                                    <Globe size={16} />
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 bg-yellow-50 text-yellow-800 rounded-xl border border-yellow-100 flex items-center gap-2">
                                <AlertCircle size={18} />
                                <span className="text-sm">
                                    لا توجد نطاقات مضافة.
                                    <Link href="/settings/domains" className="font-bold underline mx-1">
                                        أضف نطاقاً في الإعدادات
                                    </Link>
                                    أولاً.
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Path Input */}
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-slate-700 mb-2">المسار (Path)</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={path}
                                onChange={(e) => setPath(e.target.value)}
                                placeholder="offer-page"
                                className="w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-purple-500 focus:border-purple-500 block p-3 pl-10 outline-none transition-all dir-ltr text-left"
                            />
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                <span className="font-mono">/</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Live Preview Card */}
                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 mb-6">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Live Link Preview</label>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3 w-full overflow-hidden">
                            <div className="w-10 h-10 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-green-500 shrink-0">
                                <Check size={20} />
                            </div>
                            <div className="flex-1 min-w-0" dir="ltr">
                                <a href={fullUrl} target="_blank" rel="noopener noreferrer" className="text-purple-600 font-bold hover:underline truncate block w-full text-lg">
                                    {fullUrl}
                                </a>
                                <p className="text-xs text-slate-500 truncate">سيكون هذا هو الرابط العام للوصول إلى القمع</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                            <a
                                href={fullUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 px-4 py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors flex-1 sm:flex-none"
                            >
                                <ExternalLink size={16} />
                                زيارة
                            </a>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end border-t border-slate-100 pt-5">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-purple-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg hover:shadow-purple-500/25 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isSaving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
                        {!isSaving && <Check size={18} />}
                    </button>
                </div>

            </div>

            {/* Helper Note */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
                <Settings className="text-blue-600 shrink-0 mt-0.5" size={20} />
                <div>
                    <h4 className="font-bold text-blue-900 text-sm mb-1">إدارة النطاقات</h4>
                    <p className="text-xs text-blue-700 leading-relaxed">
                        يمكنك إضافة أو حذف النطاقات المخصصة من صفحة إعدادات الحساب. تأكد من توجيه سجلات DNS بشكل صحيح قبل ربط النطاق بالقمع.
                    </p>
                </div>
            </div>
        </div>
    );
};
