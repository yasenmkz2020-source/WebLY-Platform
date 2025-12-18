import React, { useState } from 'react';
import { Sparkles, ArrowRight, Check, RefreshCw, Split } from 'lucide-react';
import { AICopyVariant } from '../services/aiService';

interface AIGeneratorPanelProps {
    variants: AICopyVariant[];
    isLoading: boolean;
    onApply: (variant: AICopyVariant) => void;
    onClose: () => void;
}

export const AIGeneratorPanel: React.FC<AIGeneratorPanelProps> = ({ variants, isLoading, onApply, onClose }) => {
    return (
        <div className="fixed inset-y-0 right-0 w-[400px] bg-white dark:bg-gray-800 shadow-2xl z-[150] border-l border-gray-200 dark:border-gray-700 flex flex-col font-[Cairo]" dir="rtl">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-violet-600 text-white">
                <h3 className="font-bold flex items-center gap-2">
                    <Sparkles size={20} /> اقتراحات الذكاء الاصطناعي
                </h3>
                <button onClick={onClose} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors">
                    <ArrowRight size={20} className="rotate-180" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900/50">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center">
                        <RefreshCw size={40} className="animate-spin text-violet-600 mb-4" />
                        <h4 className="font-bold text-gray-800 dark:text-gray-100 mb-2">جاري تحليل المحتوى...</h4>
                        <p className="text-sm text-gray-500">يقوم الذكاء الاصطناعي بدراسة صفحتك وتوليد نصوص تسويقية محسنة.</p>
                    </div>
                ) : variants.length > 0 ? (
                    <div className="space-y-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 p-3 rounded-lg text-sm mb-4">
                            تم توليد {variants.length} مقترحات لتحسين نسبة التحويل.
                        </div>

                        {variants.map(variant => (
                            <div key={variant.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-xl shadow-sm hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                        {variant.targetElementId.includes('btn') ? 'زر (Button)' : 'عنوان (Headline)'}
                                    </span>
                                </div>

                                <div className="mb-3">
                                    <div className="text-xs text-red-400 line-through mb-1 opacity-70">{variant.originalText}</div>
                                    <div className="font-bold text-gray-800 dark:text-gray-100 text-lg">{variant.variantText}</div>
                                </div>

                                <div className="bg-violet-50 dark:bg-violet-900/10 p-2 rounded-lg mb-4">
                                    <p className="text-xs text-violet-700 dark:text-violet-300">
                                        <strong>لماذا هذا أفضل؟</strong> {variant.rationale}
                                    </p>
                                </div>

                                <button
                                    onClick={() => onApply(variant)}
                                    className="w-full py-2 bg-gray-900 hover:bg-black dark:bg-white dark:text-black dark:hover:bg-gray-200 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                                >
                                    <Split size={16} /> تطبيق واختبار (A/B)
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-gray-500 p-8">
                        لم يتم العثور على مقترحات. حاول مرة أخرى.
                    </div>
                )}
            </div>
        </div>
    );
};
