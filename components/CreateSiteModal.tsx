"use client";
import React, { useState } from 'react';
import { X, Globe, Layout, Monitor, ArrowLeft, Check, Search, Palette, ArrowRight, ChevronDown, Sparkles, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface CreateSiteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (siteData: any) => void;
}

const TEMPLATES = [
    { id: 'blank', name: 'قالب فارغ', description: 'ابنِ موقعك من الصفر تماماً', thumbnail: 'bg-slate-100', color: 'bg-slate-500' },
    { id: 'portfolio', name: 'ملف شخصي (Portfolio)', description: 'استعرض أعمالك ومهاراتك', thumbnail: 'bg-violet-100', color: 'bg-violet-500' },
    { id: 'store', name: 'متجر إلكتروني', description: 'بيع منتجاتك عبر الإنترنت', thumbnail: 'bg-blue-100', color: 'bg-blue-500' },
    { id: 'landing', name: 'صفحة هبوط', description: 'اجمع بيانات عملائك المحتملين', thumbnail: 'bg-green-100', color: 'bg-green-500' },
    { id: 'blog', name: 'مدونة شخصية', description: 'شارك مقالاتك وأفكارك', thumbnail: 'bg-rose-100', color: 'bg-rose-500' },
    { id: 'corporate', name: 'موقع شركات', description: 'واجهة احترافية لمشروعك', thumbnail: 'bg-amber-100', color: 'bg-amber-500' },
];

export const CreateSiteModal = ({ isOpen, onClose, onCreate }: CreateSiteModalProps) => {
    const router = useRouter();
    const [step, setStep] = useState<1 | 2>(1);

    // Step 1 State
    const [name, setName] = useState('');
    const [subdomain, setSubdomain] = useState('system');
    const [isDomainDropdownOpen, setIsDomainDropdownOpen] = useState(false);
    const [language, setLanguage] = useState<'ar' | 'en'>('ar');

    // Step 2 State
    const [selectedTab, setSelectedTab] = useState<'templates' | 'scratch'>('templates');
    const [searchQuery, setSearchQuery] = useState('');

    if (!isOpen) return null;

    const handleNext = () => {
        if (!name || !subdomain) return;
        setStep(2);
    };

    const handleSelectTemplate = (templateId: string) => {
        // Construct new site data
        const newSite = {
            name,
            subdomain,
            language,
            templateId,
            createdAt: new Date().toISOString(),
        };
        onCreate(newSite);
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className={`
                relative bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-500 
                ${step === 1 ? 'w-full max-w-lg h-auto' : 'w-full max-w-6xl h-[85vh]'}
            `}>

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-3">
                        {step === 2 && (
                            <button onClick={() => setStep(1)} className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors">
                                <ArrowRight size={20} />
                            </button>
                        )}
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                {step === 1 ? 'أنشئ موقعك الجديد' : 'اختر القالب المناسب'}
                            </h2>
                            <p className="text-sm text-slate-500">
                                {step === 1 ? 'أدخل تفاصيل موقعك الأساسية للبدء' : 'ابدأ بقالب جاهز أو صمم موقعك من الصفر'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 rounded-lg hover:bg-slate-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 hover:scrollbar-thumb-slate-300">

                    {/* STEP 1: Details */}
                    {step === 1 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">اسم الموقع</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => {
                                        setName(e.target.value);
                                        // Auto-generate subdomain if empty or matches previous name
                                        const slug = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-');
                                        if (!subdomain || subdomain === slug.slice(0, -1)) {
                                            setSubdomain(slug);
                                        }
                                    }}
                                    placeholder="مثال: متجري الإلكتروني"
                                    className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 transition-all"
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">نطاق الموقع (Domain)</label>
                                <div className="relative">
                                    <button
                                        onClick={() => setIsDomainDropdownOpen(!isDomainDropdownOpen)}
                                        className="w-full h-12 bg-white border border-slate-300 rounded-xl px-4 flex items-center justify-between shadow-sm hover:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all outline-none"
                                        dir="ltr"
                                    >
                                        <div className="flex items-center gap-2 text-slate-700 font-medium">
                                            <ChevronDown size={16} className="text-slate-400" />
                                            {subdomain === 'system' && (
                                                <span className="flex items-center gap-2">
                                                    <Globe size={16} className="text-slate-400" />
                                                    ahmed.webly.ly
                                                    <span className="bg-slate-100 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-bold">مجاني</span>
                                                </span>
                                            )}
                                            {subdomain === 'custom_1' && (
                                                <span className="flex items-center gap-2">
                                                    <Sparkles size={16} className="text-violet-500" />
                                                    www.mybrand.ly
                                                </span>
                                            )}
                                            {subdomain === 'action_add_new' && (
                                                <span className="text-violet-600 font-bold">ربط نطاق جديد...</span>
                                            )}
                                        </div>
                                    </button>

                                    {/* Dropdown Menu */}
                                    {isDomainDropdownOpen && (
                                        <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-xl border border-slate-100 ring-1 ring-black/5 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                            {/* Option A: System */}
                                            <div
                                                onClick={() => { setSubdomain('system'); setIsDomainDropdownOpen(false); }}
                                                className={`p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors ${subdomain === 'system' ? 'bg-slate-50' : ''}`}
                                                dir="ltr"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                        <Globe size={16} />
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-700 text-sm flex items-center gap-2">
                                                            ahmed.webly.ly
                                                            <span className="bg-slate-200 text-slate-600 text-[10px] px-1.5 py-0.5 rounded">مجاني</span>
                                                        </div>
                                                        <div className="text-[10px] text-slate-400">النطاق الافتراضي للنظام</div>
                                                    </div>
                                                </div>
                                                {subdomain === 'system' && <Check size={16} className="text-violet-600" />}
                                            </div>

                                            {/* Option B: Custom */}
                                            <div
                                                onClick={() => { setSubdomain('custom_1'); setIsDomainDropdownOpen(false); }}
                                                className={`p-3 flex items-center justify-between cursor-pointer hover:bg-violet-50 transition-colors ${subdomain === 'custom_1' ? 'bg-violet-50' : ''}`}
                                                dir="ltr"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-600">
                                                        <Sparkles size={16} />
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-700 text-sm">www.mybrand.ly</div>
                                                        <div className="text-[10px] text-violet-500 font-medium">نطاق مخصص (Premium)</div>
                                                    </div>
                                                </div>
                                                {subdomain === 'custom_1' && <Check size={16} className="text-violet-600" />}
                                            </div>

                                            <div className="h-px bg-slate-100 my-1 mx-3" />

                                            {/* Option C: Add New */}
                                            <div
                                                onClick={() => {
                                                    setIsDomainDropdownOpen(false);
                                                    if (confirm('سيتم نقلك إلى إعدادات النطاق لربط نطاق جديد. هل تريد المتابعة؟')) {
                                                        window.open('/dashboard/settings/domains', '_blank');
                                                    }
                                                }}
                                                className="p-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50 transition-colors text-violet-700"
                                                dir="rtl"
                                            >
                                                <Plus size={18} />
                                                <span className="font-bold text-sm">ربط نطاق جديد...</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <p className="text-xs text-slate-500 mt-2 text-right">
                                    {subdomain === 'system'
                                        ? 'سيتم نشر موقعك على نطاقنا الفرعي المجاني.'
                                        : 'سيتم نشر موقعك مباشرة على هذا النطاق المخصص.'}
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">لغة الموقع</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={() => setLanguage('ar')}
                                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${language === 'ar' ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                                    >
                                        <span className="font-bold">العربية</span>
                                    </button>
                                    <button
                                        onClick={() => setLanguage('en')}
                                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${language === 'en' ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                                    >
                                        <span className="font-bold">English</span>
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={handleNext}
                                disabled={!name || !subdomain}
                                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-4 rounded-xl mt-4 shadow-lg shadow-violet-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                التالي: اختر القالب
                                <ArrowLeft size={20} />
                            </button>
                        </div>
                    )}

                    {/* STEP 2: Templates */}
                    {step === 2 && (
                        <div className="h-full flex flex-col animate-in fade-in slide-in-from-right-8 duration-500">
                            {/* Tabs & Search */}
                            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                                <div className="bg-slate-100 p-1 rounded-xl flex gap-1 w-full md:w-auto">
                                    <button
                                        onClick={() => setSelectedTab('templates')}
                                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all flex-1 md:flex-none ${selectedTab === 'templates' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        قوالب جاهزة
                                    </button>
                                    <button
                                        onClick={() => setSelectedTab('scratch')}
                                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all flex-1 md:flex-none ${selectedTab === 'scratch' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        بناء من الصفر
                                    </button>
                                </div>
                                <div className="relative w-full md:w-64">
                                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        placeholder="ابحث عن قالب..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-10 pl-4 py-2 text-sm outline-none focus:border-violet-500 transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Templates Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                                {selectedTab === 'scratch' ? (
                                    <div
                                        onClick={() => handleSelectTemplate('blank')}
                                        className="col-span-1 md:col-span-2 lg:col-span-4 min-h-[300px] border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:border-violet-500 hover:bg-violet-50 hover:text-violet-600 transition-all cursor-pointer group"
                                    >
                                        <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <Layout size={32} />
                                        </div>
                                        <h3 className="text-xl font-bold mb-2">ابدأ بصفحة فارغة</h3>
                                        <p className="max-w-md text-center opacity-80">صمم موقعك قطعة قطعة باستخدام السحب والإفلات.</p>
                                    </div>
                                ) : (
                                    TEMPLATES.filter(t => t.id !== 'blank' && t.name.includes(searchQuery)).map((template) => (
                                        <div
                                            key={template.id}
                                            className="group relative bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 duration-300"
                                        >
                                            {/* Preview Image Area */}
                                            <div className={`h-48 w-full ${template.thumbnail} relative overflow-hidden flex items-center justify-center`}>
                                                <div className={`w-32 h-20 ${template.color} rounded-lg shadow-lg opacity-20 transform group-hover:scale-110 transition-transform duration-500`}></div>

                                                {/* Overlay Buttons */}
                                                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3 p-4">
                                                    <button
                                                        onClick={() => handleSelectTemplate(template.id)}
                                                        className="bg-violet-600 text-white px-6 py-2 rounded-full font-bold shadow-lg hover:scale-105 transition-transform w-[80%]"
                                                    >
                                                        اختر القالب
                                                    </button>
                                                    <button className="bg-white/20 text-white border border-white/50 px-6 py-2 rounded-full font-medium hover:bg-white/30 transition-colors w-[80%] backdrop-blur-md">
                                                        معاينة
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Info */}
                                            <div className="p-5">
                                                <h3 className="font-bold text-slate-800 mb-1">{template.name}</h3>
                                                <p className="text-sm text-slate-500">{template.description}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
