"use client";
import React, { useState } from 'react';
import { Search, Code, ChevronDown, ChevronUp, Save, Check } from 'lucide-react';
import { toast } from 'sonner';

interface SeoTabProps {
    initialData?: {
        seoTitle: string;
        seoDescription: string;
        headCode: string;
        bodyCode: string;
        domain?: string;
        slug?: string;
    };
    onSave: (data: any) => Promise<void>;
}

export const SeoTab: React.FC<SeoTabProps> = ({ initialData, onSave }) => {
    const [formData, setFormData] = useState({
        seoTitle: initialData?.seoTitle || '',
        seoDescription: initialData?.seoDescription || '',
        headCode: initialData?.headCode || '',
        bodyCode: initialData?.bodyCode || ''
    });

    const [isScriptsOpen, setIsScriptsOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave(formData);
            toast.success('تم حفظ إعدادات SEO بنجاح');
        } catch (e) {
            toast.error('حدث خطأ أثناء الحفظ');
        } finally {
            setIsSaving(false);
        }
    };

    const domainDisplay = initialData?.domain ? `https://${initialData.domain}` : 'https://yoursite.com';
    const slugDisplay = initialData?.slug ? `/${initialData.slug}` : '';

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 text-right" dir="rtl">

            {/* SEO Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <Search size={20} className="text-purple-600" />
                    تحسين محركات البحث (SEO)
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Form Fields */}
                    <div className="space-y-5">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-slate-700">عنوان الصفحة (Page Title)</label>
                                <span className={`text-xs ${formData.seoTitle.length > 60 ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
                                    {formData.seoTitle.length} / 60
                                </span>
                            </div>
                            <input
                                type="text"
                                value={formData.seoTitle}
                                onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                                placeholder="أدخل عنواناً جذاباً يظهر في جوجل"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-slate-700">الوصف (Meta Description)</label>
                                <span className={`text-xs ${formData.seoDescription.length > 160 ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
                                    {formData.seoDescription.length} / 160
                                </span>
                            </div>
                            <textarea
                                value={formData.seoDescription}
                                onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none min-h-[120px] resize-none"
                                placeholder="وصف مختصر يظهر تحت العنوان في نتائج البحث"
                            />
                        </div>
                    </div>

                    {/* Google Search Preview */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-3">معاينة النتيجة في جوجل</label>
                        <div className="bg-white p-5 rounded-xl border border-slate-200 select-none">
                            <div className="flex items-center gap-2 mb-1" dir="ltr">
                                <div className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center text-[10px] text-slate-500 uppercase font-bold border border-slate-200">
                                    Logo
                                </div>
                                <div className="flex flex-col leading-tight">
                                    <span className="text-xs text-slate-800 font-medium whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px]">{initialData?.domain || 'WebLY Site'}</span>
                                    <span className="text-[10px] text-slate-500 truncate">{domainDisplay}{slugDisplay}</span>
                                </div>
                            </div>
                            <h3 className="text-xl text-[#1a0dab] hover:underline cursor-pointer truncate font-normal mb-1 font-sans dir-ltr text-left">
                                {formData.seoTitle || 'عنوان صفحتك سيظهر هنا'}
                            </h3>
                            <p className="text-sm text-[#4d5156] leading-relaxed line-clamp-2 font-sans dir-ltr text-left">
                                {formData.seoDescription || 'هذا هو المكان الذي سيظهر فيه وصف صفحتك في نتائج بحث جوجل. تأكد من كتابة وصف جذاب يشرح محتوى صفحتك ويشجع المستخدمين على النقر.'}
                            </p>
                        </div>
                        <p className="text-xs text-slate-400 mt-2 text-center">
                            هذه معاينة تقريبية لكيفية ظهور صفحتك في نتائج البحث.
                        </p>
                    </div>
                </div>
            </div>

            {/* Tracking Scripts Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <button
                    onClick={() => setIsScriptsOpen(!isScriptsOpen)}
                    className="w-full flex items-center justify-between p-6 hover:bg-slate-50 transition-colors"
                >
                    <div className="flex items-center gap-2 font-bold text-slate-800 text-lg">
                        <Code size={20} className="text-blue-600" />
                        أكواد التتبع والبيكسل (Tracking Codes)
                    </div>
                    {isScriptsOpen ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
                </button>

                {isScriptsOpen && (
                    <div className="p-6 pt-0 border-t border-slate-100 space-y-6 animate-in slide-in-from-top-2">
                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-800 mb-4">
                            يمكنك هنا إضافة أكواد تتبع مثل <strong>Facebook Pixel</strong>، <strong>Google Analytics</strong>، أو <strong>Google Tag Manager</strong>.
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 font-mono text-left" dir="ltr">&lt;head&gt; Code</label>
                            <textarea
                                value={formData.headCode}
                                onChange={(e) => setFormData({ ...formData, headCode: e.target.value })}
                                className="w-full h-40 px-4 py-3 rounded-xl bg-slate-900 text-green-400 font-mono text-xs border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all outline-none resize-y"
                                placeholder="<!-- Paste your Facebook Pixel or Tracking scripts here -->"
                                dir="ltr"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 font-mono text-left" dir="ltr">&lt;body&gt; Code</label>
                            <textarea
                                value={formData.bodyCode}
                                onChange={(e) => setFormData({ ...formData, bodyCode: e.target.value })}
                                className="w-full h-40 px-4 py-3 rounded-xl bg-slate-900 text-green-400 font-mono text-xs border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all outline-none resize-y"
                                placeholder="<!-- Paste GTM Body parts here -->"
                                dir="ltr"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4">
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-purple-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg hover:shadow-purple-500/25 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed text-lg"
                >
                    {isSaving ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-b-white rounded-full animate-spin" />
                            جاري الحفظ...
                        </>
                    ) : (
                        <>
                            <Save size={20} />
                            حفظ إعدادات SEO
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};
