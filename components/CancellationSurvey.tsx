import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle } from 'lucide-react';

interface CancellationSurveyProps {
    onConfirm: (reason: string, details?: string) => void;
    onCancel: () => void;
}

export const CancellationSurvey: React.FC<CancellationSurveyProps> = ({ onConfirm, onCancel }) => {
    const [selectedReason, setSelectedReason] = useState<string>('');
    const [otherDetails, setOtherDetails] = useState('');

    const reasons = [
        { id: 'too_expensive', label: 'السعر مرتفع' },
        { id: 'missing_feature', label: 'ينقصه ميزة' },
        { id: 'better_tool', label: 'وجدت أداة أفضل' },
        { id: 'no_longer_need', label: 'لم أعد أحتاج للأداة' },
        { id: 'technical_issue', label: 'مشكلة تقنية' },
    ];

    const handleSubmit = () => {
        if (!selectedReason) return;
        const details = selectedReason === 'missing_feature' ? otherDetails : undefined;
        onConfirm(selectedReason, details);
    };

    return (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onCancel}
            />
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 max-w-md w-full relative z-10"
                dir="rtl"
            >
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">لماذا تغادر؟</h2>
                    <p className="text-gray-500 text-sm">نأسف لرؤيتك تغادر. ساعدنا في تحسين خدماتنا من خلال مشاركة سبب إلغاء اشتراكك.</p>
                </div>

                <div className="space-y-3 mb-8">
                    {reasons.map(reason => (
                        <div key={reason.id}>
                            <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${selectedReason === reason.id
                                    ? 'border-violet-600 bg-violet-50 dark:bg-violet-900/10'
                                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                                }`}>
                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selectedReason === reason.id ? 'border-violet-600' : 'border-gray-300'
                                    }`}>
                                    {selectedReason === reason.id && <div className="w-3 h-3 bg-violet-600 rounded-full" />}
                                </div>
                                <input
                                    type="radio"
                                    name="cancel_reason"
                                    value={reason.id}
                                    className="hidden"
                                    onChange={(e) => setSelectedReason(e.target.value)}
                                />
                                <span className="font-bold text-gray-700 dark:text-gray-300 text-sm">{reason.label}</span>
                            </label>

                            {selectedReason === 'missing_feature' && reason.id === 'missing_feature' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    className="mt-2 mr-8"
                                >
                                    <input
                                        type="text"
                                        placeholder="ما هي الميزة الناقصة؟"
                                        className="w-full p-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg outline-none focus:border-violet-500 bg-white dark:bg-gray-800"
                                        value={otherDetails}
                                        onChange={(e) => setOtherDetails(e.target.value)}
                                        autoFocus
                                    />
                                </motion.div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="flex-1 py-3 text-gray-500 font-bold hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                    >
                        تراجع
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!selectedReason || (selectedReason === 'missing_feature' && !otherDetails)}
                        className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        إلغاء الاشتراك
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
