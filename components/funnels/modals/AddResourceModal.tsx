"use client";

import React, { useState, useEffect } from 'react';
import { X, BookOpen, Users, FileText, Check, ChevronDown } from 'lucide-react';

interface ResourceItem {
    id: string;
    name: string;
}

interface AddResourceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (resource: { type: string; id: string | number; name: string; accessType?: string }) => void;
}

const MOCK_DATA = {
    course: [
        { id: 'c1', name: 'Digital Marketing Masterclass' },
        { id: 'c2', name: 'Crypto Trading 101' },
    ],
    community: [
        { id: 'com1', name: 'VIP Members Club' },
        { id: 'com2', name: 'Startup Founders Hub' },
    ],
    file: [
        { id: 'f1', name: 'E-book: 100 Sales Tips.pdf' },
        { id: 'f2', name: 'Checklist: Launch Day.pdf' },
    ]
};

export default function AddResourceModal({ isOpen, onClose, onAdd }: AddResourceModalProps) {
    const [selectedType, setSelectedType] = useState<string>('course');
    const [selectedItemId, setSelectedItemId] = useState<string>('');
    const [accessType, setAccessType] = useState<string>('full');

    // Reset state when modal opens
    useEffect(() => {
        if (isOpen) {
            setSelectedType('course');
            setSelectedItemId('');
            setAccessType('full');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const availableItems = MOCK_DATA[selectedType as keyof typeof MOCK_DATA] || [];

    const handleConfirm = () => {
        const item = availableItems.find(i => i.id === selectedItemId);
        if (!item) return;

        onAdd({
            type: selectedType,
            id: item.id,
            name: item.name,
            accessType: selectedType === 'course' ? accessType : undefined
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal Card */}
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
                    <h3 className="font-bold text-lg text-slate-800">إضافة مورد جديد</h3>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-50 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Step 1: Resource Type */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">نوع المورد</label>
                        <div className="relative">
                            <select
                                value={selectedType}
                                onChange={(e) => {
                                    setSelectedType(e.target.value);
                                    setSelectedItemId(''); // Reset selection on type change
                                }}
                                className="w-full appearance-none px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-100 focus:border-purple-500 outline-none text-slate-800 font-medium transition-all cursor-pointer"
                            >
                                <option value="course">كورس تدريبي (Course)</option>
                                <option value="file">ملف رقمي (Digital File)</option>
                                <option value="community">مجتمع (Community)</option>
                            </select>
                            <div className="absolute left-4 top-3.5 text-slate-500 pointer-events-none">
                                <ChevronDown size={18} />
                            </div>
                        </div>
                    </div>

                    {/* Step 2: Select Item */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">اختر المورد</label>
                        <div className="relative">
                            <select
                                value={selectedItemId}
                                onChange={(e) => setSelectedItemId(e.target.value)}
                                className="w-full appearance-none px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-100 focus:border-purple-500 outline-none text-slate-800 transition-all cursor-pointer disabled:bg-slate-50 disabled:text-slate-400"
                                disabled={availableItems.length === 0}
                            >
                                <option value="">-- اختر من القائمة --</option>
                                {availableItems.map(item => (
                                    <option key={item.id} value={item.id}>{item.name}</option>
                                ))}
                            </select>
                            <div className="absolute left-4 top-3.5 text-slate-500 pointer-events-none">
                                <ChevronDown size={18} />
                            </div>

                            {/* Visual Icon based on Type */}
                            <div className="absolute right-4 top-3.5 text-purple-500 pointer-events-none">
                                {selectedType === 'course' && <BookOpen size={18} />}
                                {selectedType === 'file' && <FileText size={18} />}
                                {selectedType === 'community' && <Users size={18} />}
                            </div>
                        </div>
                    </div>

                    {/* Step 3: Access Type (Courses Only) */}
                    {selectedType === 'course' && (
                        <div className="animate-in slide-in-from-top-2 fade-in duration-300">
                            <label className="block text-sm font-bold text-slate-700 mb-3">نوع الوصول للمحتوى</label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => setAccessType('full')}
                                    className={`
                                        px-3 py-3 rounded-xl border flex items-center justify-center gap-2 text-sm font-bold transition-all
                                        ${accessType === 'full'
                                            ? 'bg-purple-50 border-purple-200 text-purple-700 shadow-sm'
                                            : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                                        }
                                    `}
                                >
                                    وصول كامل
                                </button>
                                <button
                                    onClick={() => setAccessType('drip')}
                                    className={`
                                        px-3 py-3 rounded-xl border flex items-center justify-center gap-2 text-sm font-bold transition-all
                                        ${accessType === 'drip'
                                            ? 'bg-purple-50 border-purple-200 text-purple-700 shadow-sm'
                                            : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                                        }
                                    `}
                                >
                                    محتوى مقطر (Drip)
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end items-center gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-slate-500 hover:text-slate-800 font-bold text-sm transition-colors"
                    >
                        إلغاء
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={!selectedItemId}
                        className="px-6 py-2.5 bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white hover:bg-purple-700 font-bold rounded-xl shadow-lg shadow-purple-200 hover:shadow-purple-300 transition-all flex items-center gap-2 active:scale-95 text-sm"
                    >
                        <Check size={16} />
                        <span>إضافة المورد</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
