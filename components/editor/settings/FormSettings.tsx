import React from 'react';
import { Type, Mail, Phone, Hash, Lock } from 'lucide-react';
import { FunnelBlock } from '../../../types';
// CommonSettings removed to prevent duplication

interface SettingProps {
    block: FunnelBlock;
    updateBlock: (path: string | object, value?: any) => void;
}

export const FormSettings: React.FC<SettingProps> = ({ block, updateBlock }) => {
    const content = block.content || {};

    return (
        <div className="space-y-6">
            <div className="space-y-4">
                <h4 className="font-bold text-sm border-b pb-2">إعدادات الحقل</h4>

                {/* Input Type */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">نوع الإدخال</label>
                    <div className="grid grid-cols-2 gap-2">
                        {[
                            { val: 'text', label: 'نص', icon: Type },
                            { val: 'email', label: 'إيميل', icon: Mail },
                            { val: 'tel', label: 'جوال', icon: Phone },
                            { val: 'number', label: 'رقم', icon: Hash },
                            { val: 'password', label: 'سري', icon: Lock },
                        ].map((t) => (
                            <button
                                key={t.val}
                                onClick={() => updateBlock('content.inputType', t.val)}
                                className={`flex items-center gap-2 p-2 rounded border text-xs ${content.inputType === t.val ? 'bg-violet-50 border-violet-500 text-violet-700' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                            >
                                <t.icon size={14} /> {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Map To CRM */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">ربط بـ (CRM Mapping)</label>
                    <select
                        value={content.mapTo || 'custom'}
                        onChange={(e) => updateBlock('content.mapTo', e.target.value)}
                        className="w-full text-sm p-2 border rounded bg-yellow-50 border-yellow-200"
                    >
                        <option value="first_name">الاسم الأول (First Name)</option>
                        <option value="last_name">الاسم الأخير (Last Name)</option>
                        <option value="email">البريد الإلكتروني (Email)</option>
                        <option value="phone">رقم الهاتف (Phone)</option>
                        <option value="address">العنوان (Address)</option>
                        <option value="custom">حقل مخصص (Custom Field)</option>
                    </select>
                    <p className="text-[10px] text-gray-400 mt-1">هذا الحقل يحدد أين سيتم حفظ البيانات في جهات الاتصال.</p>
                </div>

                {/* General Props */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">العنوان (Label)</label>
                    <input
                        type="text"
                        value={content.label || ''}
                        onChange={(e) => updateBlock('content.label', e.target.value)}
                        className="w-full text-sm p-2 border rounded"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">نص توضيحي (Placeholder)</label>
                    <input
                        type="text"
                        value={content.placeholder || ''}
                        onChange={(e) => updateBlock('content.placeholder', e.target.value)}
                        className="w-full text-sm p-2 border rounded"
                    />
                </div>

                <label className="flex items-center gap-2 cursor-pointer mt-2 p-2 bg-gray-50 rounded border">
                    <input
                        type="checkbox"
                        checked={content.required}
                        onChange={(e) => updateBlock('content.required', e.target.checked)}
                        className="rounded text-violet-600"
                    />
                    <span className="text-xs font-bold">حقل إجباري (Required)</span>
                </label>

            </div>
        </div>
    );
};
