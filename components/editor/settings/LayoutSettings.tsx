import React from 'react';
import { Columns, Layout, PaintBucket } from 'lucide-react';
import { FunnelBlock, FunnelSection } from '../../../types';
// CommonSettings removed to prevent duplication

interface SettingProps {
    block: any; // FunnelSection | FunnelRow | FunnelBlock
    updateBlock: (path: string | object, value?: any) => void;
    type: 'section' | 'row' | 'column';
}

export const LayoutSettings: React.FC<SettingProps> = ({ block, updateBlock, type }) => {
    const style = block.style || {};

    return (
        <div className="space-y-6">
            <div className="space-y-4">
                <h4 className="font-bold text-sm border-b pb-2 flex items-center gap-2">
                    <Layout size={16} /> خصائص التنسيق ({type})
                </h4>

                {/* Background */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">لون الخلفية</label>
                    <div className="flex gap-2 items-center">
                        <input
                            type="color"
                            value={style.backgroundColor || '#ffffff'}
                            onChange={(e) => updateBlock('style.backgroundColor', e.target.value)}
                            className="h-9 flex-1 cursor-pointer border rounded p-1"
                        />
                        <button
                            onClick={() => updateBlock('style.backgroundColor', 'transparent')}
                            className="text-xs px-3 py-2 border rounded hover:bg-gray-50 bg-white"
                        >
                            شفاف
                        </button>
                    </div>
                </div>

                {/* Background Image */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">صورة الخلفية (URL)</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            dir="ltr"
                            value={style.backgroundImage ? style.backgroundImage.replace('url(', '').replace(')', '') : ''}
                            onChange={(e) => updateBlock('style.backgroundImage', `url(${e.target.value})`)}
                            className="flex-1 text-sm p-2 border rounded text-left"
                            placeholder="https://..."
                        />
                    </div>
                </div>

                {/* Sticky */}
                {type === 'section' && (
                    <label className="flex items-center gap-2 cursor-pointer p-3 border rounded bg-gray-50 mt-2">
                        <input
                            type="checkbox"
                            checked={style.position === 'sticky'}
                            onChange={(e) => {
                                if (e.target.checked) {
                                    updateBlock({
                                        'style.position': 'sticky',
                                        'style.top': '0',
                                        'style.zIndex': '999'
                                    });
                                } else {
                                    updateBlock({
                                        'style.position': 'relative',
                                        'style.top': 'auto',
                                        'style.zIndex': 'auto'
                                    });
                                }
                            }}
                            className="rounded text-violet-600"
                        />
                        <span className="text-xs font-bold">تثبيت في الأعلى (Sticky Header)</span>
                    </label>
                )}
            </div>
        </div>
    );
};
