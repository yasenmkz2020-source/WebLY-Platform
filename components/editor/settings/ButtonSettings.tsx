import React from 'react';
import { FunnelBlock } from '../../../types';
// CommonSettings removed to prevent duplication

interface SettingProps {
    block: FunnelBlock;
    updateBlock: (path: string | object, value?: any) => void;
}

export const ButtonSettings: React.FC<SettingProps> = ({ block, updateBlock }) => {
    const content = block.content || {};
    const style = block.style || {};

    return (
        <div className="space-y-6">
            {/* Button General */}
            <div className="space-y-4">
                <h4 className="font-bold text-sm border-b pb-2">إعدادات الزر</h4>

                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">نص الزر</label>
                    <input
                        type="text"
                        value={content.text || ''}
                        onChange={(e) => updateBlock('content.text', e.target.value)}
                        className="w-full text-sm p-2 border rounded focus:ring-2 focus:ring-violet-500 outline-none"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">نص ثانوي (اختياري)</label>
                    <input
                        type="text"
                        value={content.subtext || ''}
                        onChange={(e) => updateBlock('content.subtext', e.target.value)}
                        className="w-full text-sm p-2 border rounded focus:ring-2 focus:ring-violet-500 outline-none"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">نوع الإجراء</label>
                    <select
                        value={content.action || 'url'}
                        onChange={(e) => updateBlock('content.action', e.target.value)}
                        className="w-full text-sm p-2 border rounded bg-white"
                    >
                        <option value="url">فتح رابط (Open URL)</option>
                        <option value="next_step">الخطوة التالية (Next Step)</option>
                        <option value="submit">إرسال النموذج (Submit Form)</option>
                        <option value="popup">فتح نافذة منبثقة (Open Popup)</option>
                    </select>
                </div>

                {content.action === 'url' && (
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-1 block">الرابط (URL)</label>
                        <input
                            type="text"
                            dir="ltr"
                            value={content.url || ''}
                            onChange={(e) => updateBlock('content.url', e.target.value)}
                            className="w-full text-sm p-2 border rounded focus:ring-2 focus:ring-violet-500 outline-none text-left"
                            placeholder="https://"
                        />
                        <label className="flex items-center gap-2 mt-2">
                            <input
                                type="checkbox"
                                checked={content.target === '_blank'}
                                onChange={(e) => updateBlock('content.target', e.target.checked ? '_blank' : '_self')}
                            />
                            <span className="text-xs">فتح في نافذة جديدة</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Colors */}
            <div className="space-y-4">
                <h4 className="font-bold text-sm border-b pb-2">الألوان والمظهر</h4>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">لون الخلفية</label>
                        <div className="flex gap-2 items-center">
                            <input
                                type="color"
                                value={style.backgroundColor || '#7c3aed'}
                                onChange={(e) => updateBlock('style.backgroundColor', e.target.value)}
                                className="h-8 w-8 rounded cursor-pointer border-0 p-0 overflow-hidden"
                            />
                            <span className="text-xs font-mono">{style.backgroundColor}</span>
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">لون النص</label>
                        <div className="flex gap-2 items-center">
                            <input
                                type="color"
                                value={style.color || '#ffffff'}
                                onChange={(e) => updateBlock('style.color', e.target.value)}
                                className="h-8 w-8 rounded cursor-pointer border-0 p-0 overflow-hidden"
                            />
                            <span className="text-xs font-mono">{style.color}</span>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={content.width === 'full'}
                            onChange={(e) => updateBlock('content.width', e.target.checked ? 'full' : 'auto')}
                            className="rounded text-violet-600 focus:ring-violet-500"
                        />
                        <span className="text-sm">عرض كامل (Full Width)</span>
                    </label>
                </div>
            </div>
        </div>
    );
};
