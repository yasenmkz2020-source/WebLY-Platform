import React from 'react';
import { Eye, EyeOff, Box, Layers, Maximize, Minus, Plus } from 'lucide-react';
import { FunnelBlock, FunnelStyle } from '../../../types';

interface SettingProps {
    block: FunnelBlock | any; // FunnelSection | FunnelBlock
    updateBlock: (path: string | object, value?: any) => void;
}

const Accordion = ({ title, children, defaultOpen = false }: { title: string, children: React.ReactNode, defaultOpen?: boolean }) => {
    const [isOpen, setIsOpen] = React.useState(defaultOpen);
    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden mb-3 bg-white">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
            >
                <span className="font-bold text-sm text-gray-700">{title}</span>
                <span className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>▼</span>
            </button>
            {isOpen && <div className="p-4 space-y-4">{children}</div>}
        </div>
    );
};

export const CommonSettings: React.FC<SettingProps> = ({ block, updateBlock }) => {
    const style = block.style || {};

    const handleStyleChange = (key: keyof FunnelStyle, value: any) => {
        updateBlock('style.' + key, value);
    };

    return (
        <>
            <Accordion title="المسافات (Spacing)" defaultOpen={false}>
                {/* Padding */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">حشوة داخلية (Padding)</label>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <span className="text-[10px] text-gray-400 mb-1 block">Y (فوق/تحت)</span>
                            <select
                                value={style.paddingY || '0px'}
                                onChange={(e) => handleStyleChange('paddingY', e.target.value)}
                                className="w-full text-xs p-2 border rounded bg-gray-50 bg-white"
                            >
                                <option value="0px">0px</option>
                                <option value="sm">صغير (SM)</option>
                                <option value="md">متوسط (MD)</option>
                                <option value="lg">كبير (LG)</option>
                                <option value="xl">كبير جداً (XL)</option>
                                <option value="20px">20px</option>
                                <option value="40px">40px</option>
                                <option value="60px">60px</option>
                                <option value="80px">80px</option>
                            </select>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 mb-1 block">X (يمين/يسار)</span>
                            <select
                                value={style.paddingX || '0px'}
                                onChange={(e) => handleStyleChange('paddingX', e.target.value)}
                                className="w-full text-xs p-2 border rounded bg-gray-50 bg-white"
                            >
                                <option value="0px">0px</option>
                                <option value="sm">صغير (SM)</option>
                                <option value="md">متوسط (MD)</option>
                                <option value="lg">كبير (LG)</option>
                                <option value="xl">كبير جداً (XL)</option>
                                <option value="20px">20px</option>
                                <option value="40px">40px</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Margin */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">هوامش خارجية (Margin)</label>
                    <div className="grid grid-cols-1 gap-2">
                        <div>
                            <span className="text-[10px] text-gray-400 mb-1 block">الكل</span>
                            <input
                                type="text"
                                value={style.margin || ''}
                                placeholder="مثال: 20px 0"
                                onChange={(e) => handleStyleChange('margin', e.target.value)}
                                className="w-full text-xs p-2 border rounded"
                            />
                        </div>
                    </div>
                </div>
            </Accordion>

            <Accordion title="الحدود والظلال" defaultOpen={false}>
                {/* Borders */}
                <div className="space-y-3">
                    <div>
                        <label className="text-xs mb-1 block">نصف القطر (Border Radius)</label>
                        <input
                            type="range"
                            min="0" max="50"
                            value={parseInt(style.borderRadius || '0')}
                            onChange={(e) => handleStyleChange('borderRadius', `${e.target.value}px`)}
                            className="w-full accent-violet-600"
                        />
                        <div className="flex justify-between text-[10px] text-gray-400">
                            <span>Miter (0px)</span>
                            <span>Round (50px)</span>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs mb-1 block">نمط الحدود (Border)</label>
                        <select
                            value={style.borderStyle || 'none'}
                            onChange={(e) => {
                                handleStyleChange('borderStyle', e.target.value);
                                if (e.target.value !== 'none' && !style.borderWidth) handleStyleChange('borderWidth', '1px');
                                if (e.target.value !== 'none' && !style.borderColor) handleStyleChange('borderColor', '#e5e7eb');
                            }}
                            className="w-full text-xs p-2 border rounded mb-2"
                        >
                            <option value="none">بدون (None)</option>
                            <option value="solid">متصل (Solid)</option>
                            <option value="dashed">متقطع (Dashed)</option>
                            <option value="dotted">منقط (Dotted)</option>
                        </select>

                        {style.borderStyle && style.borderStyle !== 'none' && (
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    value={parseInt(style.borderWidth || '1')}
                                    onChange={(e) => handleStyleChange('borderWidth', `${e.target.value}px`)}
                                    className="w-16 text-xs p-2 border rounded"
                                    min="1"
                                />
                                <input
                                    type="color"
                                    value={style.borderColor || '#e5e7eb'}
                                    onChange={(e) => handleStyleChange('borderColor', e.target.value)}
                                    className="h-9 flex-1 cursor-pointer border rounded p-1"
                                />
                            </div>
                        )}
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* Shadows */}
                <div>
                    <label className="text-xs mb-1 block">الظل (Shadow)</label>
                    <select
                        value={style.shadow || 'none'}
                        onChange={(e) => handleStyleChange('shadow', e.target.value)}
                        className="w-full text-xs p-2 border rounded"
                    >
                        <option value="none">بدون</option>
                        <option value="sm">خفيف</option>
                        <option value="md">متوسط</option>
                        <option value="lg">قوي</option>
                        <option value="xl">عميق</option>
                    </select>
                </div>
            </Accordion>

            <Accordion title="الظهور (Visibility)" defaultOpen={false}>
                <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer p-2 border rounded hover:bg-gray-50">
                        <input
                            type="checkbox"
                            checked={style.hideMobile || false}
                            onChange={(e) => handleStyleChange('hideMobile', e.target.checked)}
                            className="rounded text-violet-600 focus:ring-violet-500"
                        />
                        <span className="text-xs flex items-center gap-2">
                            <EyeOff size={14} className="text-gray-400" /> إخفاء في الجوال
                        </span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer p-2 border rounded hover:bg-gray-50">
                        <input
                            type="checkbox"
                            checked={style.hideDesktop || false}
                            onChange={(e) => handleStyleChange('hideDesktop', e.target.checked)}
                            className="rounded text-violet-600 focus:ring-violet-500"
                        />
                        <span className="text-xs flex items-center gap-2">
                            <EyeOff size={14} className="text-gray-400" /> إخفاء في سطح المكتب
                        </span>
                    </label>
                </div>
            </Accordion>
        </>
    );
};
