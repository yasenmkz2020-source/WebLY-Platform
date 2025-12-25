import React from 'react';
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify } from 'lucide-react';
import { FunnelBlock } from '../../../types';
// CommonSettings removed to prevent duplication

interface SettingProps {
    block: FunnelBlock;
    updateBlock: (path: string | object, value?: any) => void;
}

export const TypographySettings: React.FC<SettingProps> = ({ block, updateBlock }) => {
    const content = block.content || {};
    const style = block.style || {};

    return (
        <div className="space-y-6">
            {/* General Content */}
            <div className="space-y-4">
                <h4 className="font-bold text-sm border-b pb-2">المحتوى</h4>
                <textarea
                    value={content.text || ''}
                    onChange={(e) => updateBlock('content.text', e.target.value)}
                    rows={4}
                    className="w-full text-sm p-2 border rounded focus:ring-2 focus:ring-violet-500 outline-none"
                    placeholder="أدخل النص هنا..."
                />
            </div>

            {/* Typography Styles */}
            <div className="space-y-4">
                <h4 className="font-bold text-sm border-b pb-2">الخطوط (Typography)</h4>

                {/* Font Family */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">نوع الخط</label>
                    <select
                        value={style.fontFamily || 'inherit'}
                        onChange={(e) => updateBlock('style.fontFamily', e.target.value)}
                        className="w-full text-sm p-2 border rounded bg-white"
                    >
                        <option value="inherit">الافتراضي (النظام)</option>
                        <option value="'Cairo', sans-serif">Cairo (عربي)</option>
                        <option value="'Tajawal', sans-serif">Tajawal (عربي)</option>
                        <option value="'Inter', sans-serif">Inter</option>
                        <option value="'Roboto', sans-serif">Roboto</option>
                    </select>
                </div>

                {/* Font Size */}
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-gray-500">حجم الخط</label>
                        <input
                            type="number"
                            value={parseInt(style.fontSize || (block.type === 'headline' ? '32' : '16'))}
                            onChange={(e) => updateBlock('style.fontSize', `${e.target.value}px`)}
                            className="w-16 text-xs p-1 border rounded text-center"
                        />
                    </div>
                    <input
                        type="range"
                        min="10" max="120"
                        value={parseInt(style.fontSize || (block.type === 'headline' ? '32' : '16'))}
                        onChange={(e) => updateBlock('style.fontSize', `${e.target.value}px`)}
                        className="w-full accent-violet-600"
                    />
                </div>

                {/* Color */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">لون النص</label>
                    <div className="flex gap-2 items-center">
                        <input
                            type="color"
                            value={style.color || '#000000'}
                            onChange={(e) => updateBlock('style.color', e.target.value)}
                            className="h-8 w-8 rounded cursor-pointer border-0 p-0 overflow-hidden shadow-sm"
                        />
                        <input
                            type="text"
                            value={style.color || '#000000'}
                            onChange={(e) => updateBlock('style.color', e.target.value)}
                            className="flex-1 text-xs p-2 border rounded font-mono uppercase"
                        />
                    </div>
                </div>

                {/* Weight & Style Buttons */}
                <div className="flex gap-1 bg-gray-50 p-1 rounded border">
                    <button
                        onClick={() => updateBlock('style.fontWeight', style.fontWeight === 'bold' ? 'normal' : 'bold')}
                        className={`flex-1 p-2 rounded hover:bg-white hover:shadow-sm transition-all ${style.fontWeight === 'bold' || style.fontWeight === '700' ? 'bg-white shadow text-violet-600' : 'text-gray-500'}`}
                        title="Bold"
                    >
                        <Bold size={16} className="mx-auto" />
                    </button>
                    <button
                        onClick={() => updateBlock('style.fontStyle', style.fontStyle === 'italic' ? 'normal' : 'italic')}
                        className={`flex-1 p-2 rounded hover:bg-white hover:shadow-sm transition-all ${style.fontStyle === 'italic' ? 'bg-white shadow text-violet-600' : 'text-gray-500'}`}
                        title="Italic"
                    >
                        <Italic size={16} className="mx-auto" />
                    </button>
                    <button
                        onClick={() => updateBlock('style.textDecoration', style.textDecoration === 'underline' ? 'none' : 'underline')}
                        className={`flex-1 p-2 rounded hover:bg-white hover:shadow-sm transition-all ${style.textDecoration === 'underline' ? 'bg-white shadow text-violet-600' : 'text-gray-500'}`}
                        title="Underline"
                    >
                        <Underline size={16} className="mx-auto" />
                    </button>
                </div>

                {/* Alignment */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">محاذاة النص</label>
                    <div className="flex gap-1 bg-gray-50 p-1 rounded border">
                        {['left', 'center', 'right', 'justify'].map((align) => (
                            <button
                                key={align}
                                onClick={() => updateBlock('content.align', align)}
                                className={`flex-1 p-2 rounded hover:bg-white hover:shadow-sm transition-all ${content.align === align ? 'bg-white shadow text-violet-600' : 'text-gray-500'}`}
                            >
                                {align === 'left' && <AlignLeft size={16} className="mx-auto" />}
                                {align === 'center' && <AlignCenter size={16} className="mx-auto" />}
                                {align === 'right' && <AlignRight size={16} className="mx-auto" />}
                                {align === 'justify' && <AlignJustify size={16} className="mx-auto" />}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Line Height */}
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-gray-500">ارتفاع السطر (Line Height)</label>
                        <span className="text-[10px] text-gray-400">{style.lineHeight || '1.5'}</span>
                    </div>
                    <input
                        type="range"
                        min="1" max="3" step="0.1"
                        value={parseFloat(style.lineHeight || '1.5')}
                        onChange={(e) => updateBlock('style.lineHeight', e.target.value)}
                        className="w-full accent-violet-600"
                    />
                </div>
            </div>
        </div>
    );
};
