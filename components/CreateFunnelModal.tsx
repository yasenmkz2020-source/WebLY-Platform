
import React, { useState } from 'react';
import { FunnelData } from '@/types';
import { X, Globe, Layout, Type } from 'lucide-react';

interface CreateFunnelModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (funnel: FunnelData) => void;
    onSave?: (name: string) => void;
    userSubdomain?: string;
}

export const CreateFunnelModal: React.FC<CreateFunnelModalProps> = ({ isOpen, onClose, onSuccess, onSave, userSubdomain = 'mysite' }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        path: '',
        domain: 'webly.ly'
    });

    if (!isOpen) return null;

    const handleConfirm = () => {
        // Mock funnel data to satisfy type safety
        const mockFunnel: any = {
            id: `new-${Date.now()}`,
            name: formData.name,
            createdAt: new Date().toISOString(),
            pages: [],
            domain: `${formData.path || 'funnel'}.${userSubdomain}.${formData.domain}`
        };

        if (onSuccess) {
            onSuccess(mockFunnel);
        } else if (onSave) {
            onSave(formData.name);
        }
        onClose();
        // Reset state
        setStep(1);
        setFormData({ name: '', path: '', domain: 'webly.ly' });
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" dir="rtl">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

            {/* Modal Content */}
            <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">إنشاء قمع جديد</h3>
                        <p className="text-slate-500 text-sm mt-1">ابدأ رحلة مبيعاتك الجديدة في ثوانٍ</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 space-y-6 overflow-y-auto">

                    {/* Input Group: Name */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                            <Type size={16} className="text-brand-500" />
                            اسم القمع
                        </label>
                        <input
                            type="text"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all outline-none"
                            placeholder="مثال: عرض الجمعة البيضاء..."
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            autoFocus
                        />
                    </div>

                    {/* Input Group: Slug/Path */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                            <Globe size={16} className="text-brand-500" />
                            رابط القمع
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

                    {/* Template Selection Mockup */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                            <Layout size={16} className="text-brand-500" />
                            نوع القمع
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="border-2 border-brand-500 bg-brand-50 rounded-xl p-4 cursor-pointer relative">
                                <span className="absolute top-2 left-2 text-brand-600 bg-white px-2 py-0.5 rounded-full text-xs font-bold shadow-sm">محدد</span>
                                <div className="h-20 bg-white rounded-lg border border-brand-200 mb-2 flex items-center justify-center">
                                    <span className="text-4xl">💰</span>
                                </div>
                                <p className="text-sm font-bold text-brand-900 text-center">بيع منتج</p>
                            </div>
                            <div className="border border-slate-200 hover:border-brand-300 hover:bg-slate-50 rounded-xl p-4 cursor-pointer transition-all">
                                <div className="h-20 bg-slate-100 rounded-lg border border-slate-200 mb-2 flex items-center justify-center">
                                    <span className="text-4xl">🎁</span>
                                </div>
                                <p className="text-sm font-medium text-slate-600 text-center">جمع بيانات (Lead)</p>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 text-slate-600 hover:text-slate-800 hover:bg-slate-200/50 rounded-xl font-medium transition-colors"
                    >
                        إلغاء
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={!formData.name}
                        className="px-8 py-2.5 bg-brand-600 text-white hover:bg-brand-700 rounded-xl font-bold shadow-lg shadow-brand-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                    >
                        حفظ وإنشاء القمع
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateFunnelModal;
