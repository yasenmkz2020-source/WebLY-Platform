"use client";

import React, { useState } from 'react';
import {
    Zap,
    Plus,
    Trash2,
    ArrowLeft,
    Mail,
    MessageCircle,
    Tag,
    GraduationCap,
    FileText,
    MousePointerClick,
    ShoppingBag,
    X,
    Check
} from 'lucide-react';

// --- Types ---

type AutomationType = 'trigger' | 'action';

interface Option {
    id: string;
    label: string;
    icon: React.ElementType;
    description: string;
}

interface AutomationRule {
    id: string;
    trigger: Option;
    action: Option;
}

// --- Mock Options ---

const TRIGGER_OPTIONS: Option[] = [
    { id: 'sale', label: 'شراء منتج جديد', icon: ShoppingBag, description: 'عندما يقوم العميل بإتمام عملية شراء بنجاح' },
    { id: 'visit', label: 'زيارة الصفحة', icon: MousePointerClick, description: 'عندما يقوم شخص بزيارة هذه الصفحة' },
    { id: 'form', label: 'تعبئة نموذج', icon: FileText, description: 'عندما يقوم الزائر بإرسال بياناته عبر النموذج' },
];

const ACTION_OPTIONS: Option[] = [
    { id: 'email', label: 'إرسال بريد إلكتروني', icon: Mail, description: 'أرسل بريداً ترحيبياً أو ملفاً مرفقاً' },
    { id: 'whatsapp', label: 'إرسال رسالة واتساب', icon: MessageCircle, description: 'تنبيه فوري عبر واتساب (يوصى به)' },
    { id: 'tag', label: 'إضافة وسم (Tag)', icon: Tag, description: 'صنف العميل لتقسيم جمهورك لاحقاً' },
    { id: 'course', label: 'تسجيل في كورس', icon: GraduationCap, description: 'امنح العميل صلاحية الدخول لمنطقة الأعضاء' },
];

export default function AutomationTab() {
    const [rules, setRules] = useState<AutomationRule[]>([]);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalStep, setModalStep] = useState<1 | 2>(1);
    const [selectedTrigger, setSelectedTrigger] = useState<Option | null>(null);
    const [selectedAction, setSelectedAction] = useState<Option | null>(null);

    const handleOpenModal = () => {
        setModalStep(1);
        setSelectedTrigger(null);
        setSelectedAction(null);
        setIsModalOpen(true);
    };

    const handleSaveRule = () => {
        if (selectedTrigger && selectedAction) {
            const newRule: AutomationRule = {
                id: Math.random().toString(36).substr(2, 9),
                trigger: selectedTrigger,
                action: selectedAction
            };
            setRules([...rules, newRule]);
            setIsModalOpen(false);
        }
    };

    const handleDeleteRule = (id: string) => {
        setRules(rules.filter(r => r.id !== id));
    };

    return (
        <div className="animate-in fade-in duration-300 space-y-6">

            {/* --- Rules List --- */}
            {rules.length > 0 ? (
                <div className="space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <h3 className="font-bold text-slate-700">قواعد الأتمتة النشطة ({rules.length})</h3>
                        <button
                            onClick={handleOpenModal}
                            className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-black transition-colors"
                        >
                            <Plus size={16} />
                            <span>إضافة قاعدة</span>
                        </button>
                    </div>

                    <div className="grid gap-3">
                        {rules.map((rule) => (
                            <div key={rule.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 group hover:border-purple-200 hover:shadow-sm transition-all">
                                {/* Delete Button (Left in RTL) */}
                                <button
                                    onClick={() => handleDeleteRule(rule.id)}
                                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="حذف القاعدة"
                                >
                                    <Trash2 size={18} />
                                </button>

                                <div className="flex-1 flex items-center gap-4">
                                    {/* Trigger */}
                                    <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                                        <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                                            <rule.trigger.icon size={16} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold mb-0.5">عندما يحدث:</p>
                                            <p className="text-sm font-bold text-slate-700">{rule.trigger.label}</p>
                                        </div>
                                    </div>

                                    {/* Arrow */}
                                    <div className="text-slate-300">
                                        <ArrowLeft size={20} />
                                    </div>

                                    {/* Action */}
                                    <div className="flex-1 flex items-center gap-3 bg-purple-50 px-4 py-2 rounded-lg border border-purple-100">
                                        <div className="w-8 h-8 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center">
                                            <rule.action.icon size={16} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-purple-400 font-bold mb-0.5">قم بتنفيذ:</p>
                                            <p className="text-sm font-bold text-purple-800">{rule.action.label}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                /* --- Empty State --- */
                <div className="flex flex-col items-center justify-center py-16 bg-white border-2 border-dashed border-slate-200 rounded-2xl">
                    <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mb-4 text-purple-500">
                        <Zap size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2">لا توجد قواعد أتمتة بعد</h3>
                    <p className="text-slate-500 mb-6 text-center max-w-sm">
                        قم بإنشاء قواعد بسيطة (إذا حدث كذا &larr; افعل كذا) لتوفير الوقت وزيادة مبيعاتك تلقائياً.
                    </p>
                    <button
                        onClick={handleOpenModal}
                        className="bg-purple-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-purple-700 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                    >
                        <Plus size={18} />
                        <span>إنشاء قاعدة جديدة</span>
                    </button>
                </div>
            )}

            {/* --- Dialog / Modal --- */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />

                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">
                                    {modalStep === 1 ? 'الخطوة 1: اختر الحدث (Trigger)' : 'الخطوة 2: اختر الإجراء (Action)'}
                                </h3>
                                <p className="text-sm text-slate-400 mt-1">
                                    {modalStep === 1 ? 'ما الذي يجب أن يحدث لبدء الأتمتة؟' : 'ماذا تريد أن يحدث بعد ذلك؟'}
                                </p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-50">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto bg-slate-50/50">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {(modalStep === 1 ? TRIGGER_OPTIONS : ACTION_OPTIONS).map((option) => {
                                    const isSelected = modalStep === 1
                                        ? selectedTrigger?.id === option.id
                                        : selectedAction?.id === option.id;

                                    return (
                                        <button
                                            key={option.id}
                                            onClick={() => modalStep === 1 ? setSelectedTrigger(option) : setSelectedAction(option)}
                                            className={`
                                                relative p-4 rounded-xl text-right border-2 transition-all flex items-start gap-4 group
                                                ${isSelected
                                                    ? 'bg-purple-50 border-purple-500 shadow-md ring-1 ring-purple-500'
                                                    : 'bg-white border-transparent shadow-sm hover:border-slate-300'
                                                }
                                            `}
                                        >
                                            <div className={`
                                                w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors
                                                ${isSelected ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-purple-600'}
                                            `}>
                                                <option.icon size={20} />
                                            </div>
                                            <div>
                                                <h4 className={`font-bold mb-1 ${isSelected ? 'text-purple-700' : 'text-slate-700'}`}>
                                                    {option.label}
                                                </h4>
                                                <p className="text-xs text-slate-400 leading-relaxed">
                                                    {option.description}
                                                </p>
                                            </div>
                                            {isSelected && (
                                                <div className="absolute top-3 left-3 w-5 h-5 bg-purple-600 rounded-full flex items-center justify-center text-white">
                                                    <Check size={12} />
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-between items-center">
                            {modalStep === 2 ? (
                                <button
                                    onClick={() => setModalStep(1)}
                                    className="text-slate-500 font-bold hover:bg-slate-50 px-4 py-2 rounded-lg transition-colors"
                                >
                                    رجوع للوراء
                                </button>
                            ) : (
                                <div></div>
                            )}

                            {modalStep === 1 ? (
                                <button
                                    disabled={!selectedTrigger}
                                    onClick={() => setModalStep(2)}
                                    className="bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-black transition-all"
                                >
                                    <span>التالي: اختيار الإجراء</span>
                                    <ArrowLeft size={16} />
                                </button>
                            ) : (
                                <button
                                    disabled={!selectedAction}
                                    onClick={handleSaveRule}
                                    className="bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-purple-700 transition-all shadow-lg hover:shadow-purple-200"
                                >
                                    <span>حفظ القاعدة والشروط</span>
                                    <Check size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
