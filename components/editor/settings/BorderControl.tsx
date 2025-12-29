import React from 'react';

export const BorderControl = ({ style, onChange }: any) => {
    return (
        <div className="flex flex-col gap-3">
            {/* Border Style */}
            <div>
                <span className="text-xs font-bold text-slate-700">نمط الحدود (Style)</span>
                <select
                    value={style.borderStyle || 'none'}
                    onChange={(e) => onChange('borderStyle', e.target.value)}
                    className="w-full text-xs p-1 mt-1 border rounded bg-white"
                >
                    <option value="none">بدون (None)</option>
                    <option value="solid">متصل (Solid)</option>
                    <option value="dashed">متقطع (Dashed)</option>
                    <option value="dotted">منقط (Dotted)</option>
                </select>
            </div>

            {style.borderStyle && style.borderStyle !== 'none' && (
                <>
                    {/* Width */}
                    <div>
                        <div className="flex justify-between text-xs mb-1">
                            <span className="font-bold text-slate-700">السُمك (Width)</span>
                            <span className="text-slate-500">{style.borderWidth || '0px'}</span>
                        </div>
                        <input
                            type="range" min="0" max="20"
                            value={parseInt(style.borderWidth || '0')}
                            onChange={(e) => onChange('borderWidth', e.target.value + 'px')}
                            className="w-full accent-purple-600 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                    {/* Color */}
                    <div>
                        <span className="text-xs font-bold text-slate-700">اللون (Color)</span>
                        <div className="flex items-center gap-2 mt-1">
                            <input
                                type="color"
                                value={style.borderColor || '#000000'}
                                onChange={(e) => onChange('borderColor', e.target.value)}
                                className="w-full h-8 p-0 border rounded cursor-pointer"
                            />
                        </div>
                    </div>
                </>
            )}

            {/* Radius */}
            <div>
                <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold text-slate-700">نصف القطر (Radius)</span>
                    <span className="text-slate-500">{style.borderRadius || '0px'}</span>
                </div>
                <input
                    type="range" min="0" max="50"
                    value={parseInt(style.borderRadius || '0')}
                    onChange={(e) => onChange('borderRadius', e.target.value + 'px')}
                    className="w-full accent-purple-600 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
            </div>
        </div>
    );
};
