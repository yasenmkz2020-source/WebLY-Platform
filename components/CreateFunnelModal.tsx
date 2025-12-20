
"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FunnelData } from '@/types';
import { X, Search, ChevronRight, Check, TrendingUp, Users, ArrowRight, ArrowLeft, Target, Layout, FileText, Eye, Type, Globe, ShoppingBag, Video, Wrench, FastForward } from 'lucide-react';
import { FUNNEL_TEMPLATES, FunnelTemplateConfig } from '@/data/funnelTemplates';
import { TemplatePreview } from './funnels/TemplatePreview';
import { funnelService } from '@/services/funnelService';

interface CreateFunnelModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (funnel: FunnelData) => void;
    userSubdomain?: string;
}

export const CreateFunnelModal: React.FC<CreateFunnelModalProps> = ({ isOpen, onClose, onSuccess, userSubdomain = 'mysite' }) => {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [selectedGoal, setSelectedGoal] = useState<'audience' | 'sales' | 'webinar' | 'custom'>('audience');
    const [selectedTemplate, setSelectedTemplate] = useState<FunnelTemplateConfig | null>(null);
    const [previewTemplate, setPreviewTemplate] = useState<FunnelTemplateConfig | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        path: '',
        domain: 'webly.ly'
    });

    if (!isOpen) return null;

    // Filter templates based on goal
    // Filter templates based on goal
    const filteredTemplates = FUNNEL_TEMPLATES.filter(t => t.category === selectedGoal);

    const handleConfirm = async () => {
        if (!selectedTemplate) return;

        try {
            // Save using service
            const newFunnel = await funnelService.createFunnel({
                name: formData.name,
                domain: `${formData.path}.${userSubdomain}.webly.ly`,
                goal: selectedGoal,
                currency: 'USD',
                initialPages: selectedTemplate.schema.pages || []
            });

            // Close & Navigate
            // Close & Navigate
            onClose();
            if (newFunnel && newFunnel.id) {
                router.push(`/funnels/${newFunnel.id}/editor?new_funnel=true`);
            } else {
                alert("Error: Funnel ID missing");
            }

            // Reset Form (delayed)
            setTimeout(() => {
                setStep(1);
                setFormData({ name: '', path: '', domain: 'webly.ly' });
                setSelectedTemplate(null);
            }, 500);

        } catch (error) {
            console.error("Failed to create funnel:", error);
        }
    };

    return (
        <div className="fixed inset-0 z-9999 flex items-center justify-center p-4" dir="rtl">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm transition-opacity" onClick={onClose} />

            {/* Modal Content */}
            <div className="bg-white rounded-2xl w-full max-w-5xl h-auto max-h-[85vh] shadow-2xl relative z-10 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-300">

                {/* Header */}
                <div className="px-6 py-3 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-20">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">إنشاء قمع جديد</h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                            <span className={step >= 1 ? "text-brand-600 font-bold" : ""}>1. الهدف</span>
                            <span className="text-slate-300">/</span>
                            <span className={step >= 2 ? "text-brand-600 font-bold" : ""}>2. القالب</span>
                            <span className="text-slate-300">/</span>
                            <span className={step >= 3 ? "text-brand-600 font-bold" : ""}>3. التفاصيل</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Body Content */}
                <div className="mt-2 mb-2 px-4">
                    <div className="flex items-center justify-between relative max-w-3xl mx-auto">
                        {/* Connecting Lines */}
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-100 -z-10 -translate-y-1/2"></div>
                        <div
                            className="absolute top-1/2 right-0 h-0.5 bg-purple-600 -z-10 -translate-y-1/2 transition-all duration-500"
                            style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
                        ></div>

                        {/* Step 1: Goal */}
                        <div className="flex flex-col items-center gap-2 bg-white px-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${step >= 1
                                ? 'bg-purple-600 border-purple-100 text-white shadow-lg shadow-purple-200'
                                : 'bg-slate-100 border-slate-50 text-slate-400'
                                } ${step > 1 ? 'bg-purple-100! text-purple-600! border-white!' : ''}`}>
                                {step > 1 ? <Check size={16} /> : <Target size={14} />}
                            </div>
                            <span className={`text-[10px] font-bold ${step >= 1 ? 'text-purple-700' : 'text-slate-400'}`}>الهدف</span>
                        </div>

                        {/* Step 2: Template */}
                        {/* Step 2: Template */}
                        <div className="flex flex-col items-center gap-2 bg-white px-2" title={selectedGoal === 'custom' ? 'تم التخطي' : ''}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${step >= 2
                                ? 'bg-purple-600 border-purple-100 text-white shadow-lg shadow-purple-200'
                                : 'bg-slate-100 border-slate-50 text-slate-400'
                                } ${step > 2 && selectedGoal !== 'custom' ? 'bg-purple-100! text-purple-600! border-white!' : ''}`}>
                                {step > 2 ? (selectedGoal === 'custom' ? <FastForward size={16} className="text-white" /> : <Check size={16} />) : <Layout size={14} />}
                            </div>
                            <span className={`text-[10px] font-bold ${step >= 2 ? 'text-purple-700' : 'text-slate-400'}`}>القالب</span>
                        </div>

                        {/* Step 3: Details */}
                        <div className="flex flex-col items-center gap-2 bg-white px-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${step >= 3
                                ? 'bg-purple-600 border-purple-100 text-white shadow-lg shadow-purple-200'
                                : 'bg-slate-100 border-slate-50 text-slate-400'
                                }`}>
                                <FileText size={14} />
                            </div>
                            <span className={`text-[10px] font-bold ${step >= 3 ? 'text-purple-700' : 'text-slate-400'}`}>التفاصيل</span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6">

                    {/* STEP 1: CHOOSE GOAL */}
                    {step === 1 && (
                        <div className="max-w-4xl mx-auto pb-4 pt-0 animate-in slide-in-from-right-8 duration-500">
                            <h2 className="text-3xl font-extrabold text-center mt-0 mb-4 text-slate-900">ما هو هدفك الرئيسي؟</h2>
                            <div className="grid grid-cols-2 gap-3">
                                {/* Option 1: Audience */}
                                <button
                                    onClick={() => { setSelectedGoal('audience'); setStep(2); }}
                                    className="group relative bg-white p-4 h-32 rounded-2xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all duration-300 text-right flex flex-col justify-between"
                                >
                                    <div className="flex justify-between items-start w-full">
                                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                                            <Users size={20} />
                                        </div>
                                        <div className="bg-blue-50 text-blue-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ArrowLeft size={16} />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-1">بناء جمهور</h3>
                                        <p className="text-xs font-medium text-slate-500 leading-tight">جمع الايميلات وبناء القائمة</p>
                                    </div>
                                </button>

                                {/* Option 2: Sell */}
                                <button
                                    onClick={() => { setSelectedGoal('sales'); setStep(2); }}
                                    className="group relative bg-white p-4 h-32 rounded-2xl border-2 border-slate-100 hover:border-emerald-500 hover:shadow-lg transition-all duration-300 text-right flex flex-col justify-between"
                                >
                                    <div className="flex justify-between items-start w-full">
                                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                                            <ShoppingBag size={20} />
                                        </div>
                                        <div className="bg-emerald-50 text-emerald-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ArrowLeft size={16} />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-1">بيع</h3>
                                        <p className="text-xs font-medium text-slate-500 leading-tight">بيع المنتجات أو الخدمات</p>
                                    </div>
                                </button>

                                {/* Option 3: Webinar */}
                                <button
                                    onClick={() => { setSelectedGoal('webinar'); setStep(2); }}
                                    className="group relative bg-white p-4 h-32 rounded-2xl border-2 border-slate-100 hover:border-red-500 hover:shadow-lg transition-all duration-300 text-right flex flex-col justify-between"
                                >
                                    <div className="flex justify-between items-start w-full">
                                        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
                                            <Video size={20} />
                                        </div>
                                        <div className="bg-red-50 text-red-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ArrowLeft size={16} />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-1">ويبينار</h3>
                                        <p className="text-xs font-medium text-slate-500 leading-tight">بث ندوات تلقائية</p>
                                    </div>
                                </button>

                                {/* Option 4: Custom */}
                                <button
                                    onClick={() => {
                                        setSelectedGoal('custom');
                                        const blank = FUNNEL_TEMPLATES.find(t => t.category === 'custom');
                                        setSelectedTemplate(blank || null);
                                        setStep(3);
                                    }}
                                    className="group relative bg-white p-4 h-32 rounded-2xl border-2 border-slate-100 hover:border-slate-800 hover:shadow-lg transition-all duration-300 text-right flex flex-col justify-between"
                                >
                                    <div className="flex justify-between items-start w-full">
                                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 group-hover:scale-110 transition-transform">
                                            <Wrench size={20} />
                                        </div>
                                        <div className="bg-slate-50 text-slate-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ArrowLeft size={16} />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-1">مخصص</h3>
                                        <p className="text-xs font-medium text-slate-500 leading-tight">بناء من الصفر</p>
                                    </div>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: SELECT TEMPLATE */}
                    {step === 2 && (
                        <div className="animate-in slide-in-from-right-8 duration-500">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-slate-800">
                                    اختر القالب المناسب ({selectedGoal === 'audience' ? 'جمهور' : selectedGoal === 'sales' ? 'مبيعات' : 'ويبينار'})
                                </h2>
                                <button onClick={() => setStep(1)} className="text-sm font-bold text-slate-500 hover:text-brand-600 flex items-center gap-1">
                                    <ArrowRight size={16} />
                                    تغيير الهدف
                                </button>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                {filteredTemplates.map((template) => (
                                    <div
                                        key={template.id}
                                        onClick={() => setPreviewTemplate(template)}
                                        className={`group flex flex-col min-h-[220px] bg-white rounded-xl border-2 overflow-hidden hover:shadow-xl transition-all duration-300 relative cursor-pointer ${selectedTemplate?.id === template.id ? 'border-brand-500 ring-4 ring-brand-500/10' : 'border-slate-100 hover:border-brand-200'}`}
                                    >
                                        {/* Thumbnail */}
                                        <div className="h-32 w-full relative shrink-0 overflow-hidden">
                                            <img src={template.thumbnail} alt={template.name} className="w-full h-32 object-cover object-center group-hover:scale-105 transition-transform duration-700" />

                                            {/* Hover Actions */}
                                            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setPreviewTemplate(template); }}
                                                    className="bg-white/90 hover:bg-white text-slate-800 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                                                >
                                                    <Eye size={16} />
                                                    معاينة
                                                </button>
                                                <button
                                                    onClick={() => setSelectedTemplate(template)}
                                                    className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-75"
                                                >
                                                    <Check size={16} />
                                                    اختر هذا
                                                </button>
                                            </div>
                                        </div>

                                        {/* Info */}
                                        <div className="p-3 flex items-start flex-col">
                                            <h3 className="text-sm font-bold text-slate-800 truncate w-full">{template.name}</h3>
                                            <p className="text-xs text-slate-500 line-clamp-2 mt-1">{template.description}</p>
                                        </div>

                                        {/* Selected Indicator */}
                                        {selectedTemplate?.id === template.id && (
                                            <div className="absolute top-2 right-2 bg-brand-500 text-white p-1 rounded-full shadow-lg animate-in zoom-in">
                                                <Check size={16} strokeWidth={3} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* STEP 3: DETAILS */}
                    {step === 3 && (
                        <div className="max-w-xl mx-auto py-8 animate-in slide-in-from-right-8 duration-500">
                            <div className="text-center mb-8">
                                <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                                    <Layout size={32} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">تسمية القمع الجديد</h2>
                                <p className="text-slate-500">لقد اخترت قالب "{selectedTemplate?.name}". لنبدأ بإعداد التفاصيل الأساسية.</p>
                            </div>

                            <div className="space-y-6 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
                                <div>
                                    <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                        <Type size={16} className="text-brand-500" />
                                        اسم القمع
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all outline-none"
                                        placeholder="مثال: عرض الصيف 2024"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        autoFocus
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                        <Globe size={16} className="text-brand-500" />
                                        رابط القمع (Slug)
                                    </label>
                                    <div className="flex border border-slate-200 rounded-xl overflow-hidden focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/10 transition-all">
                                        <div className="bg-slate-50 px-4 py-3 text-slate-500 text-sm font-medium border-l border-slate-200 dir-ltr flex items-center">
                                            {userSubdomain}.webly.ly/
                                        </div>
                                        <input
                                            type="text"
                                            className="flex-1 px-4 py-3 outline-none text-left dir-ltr"
                                            placeholder="offer-name"
                                            value={formData.path}
                                            onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-8 py-5 bg-white border-t border-slate-100 flex justify-between items-center z-20">
                    <button
                        onClick={() => {
                            if (step === 3 && selectedGoal === 'custom') {
                                setStep(1);
                            } else if (step > 1) {
                                setStep(step - 1);
                            } else {
                                onClose();
                            }
                        }}
                        className="px-6 py-2.5 text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded-xl font-medium transition-colors flex items-center gap-2"
                    >
                        {step > 1 && <ArrowRight size={18} />}
                        {step === 1 ? 'إلغاء' : 'السابق'}
                    </button>

                    <button
                        onClick={() => {
                            if (step === 1) setStep(2);
                            else if (step === 2 && selectedTemplate) setStep(3);
                            else if (step === 3) handleConfirm();
                        }}
                        disabled={step === 2 && !selectedTemplate || step === 3 && !formData.name}
                        className="px-8 py-2.5 bg-purple-600 text-white hover:bg-purple-700 rounded-xl font-bold shadow-lg shadow-purple-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 flex items-center gap-2"
                    >
                        {step === 3 ? 'بدء التعديل' : 'التالي'}
                        {step < 3 && <ArrowLeft size={18} />}
                    </button>
                </div>

            </div>

            {/* Template Preview Modal */}
            {previewTemplate && (
                <TemplatePreview
                    isOpen={!!previewTemplate}
                    onClose={() => setPreviewTemplate(null)}
                    url={previewTemplate.previewUrl}
                    image={previewTemplate.thumbnail}
                    title={previewTemplate.name}
                    description={previewTemplate.description}
                    onSelect={() => {
                        setSelectedTemplate(previewTemplate);
                        setPreviewTemplate(null);
                        setStep(3);
                    }}
                />
            )}
        </div>
    );
};

export default CreateFunnelModal;
