import React, { useState, useEffect, useRef } from 'react';
import { Layers, Move, Droplet, Sun, Maximize, Eye } from 'lucide-react';
import { ColorPicker } from './ColorPicker';

interface ShadowControlProps {
    value?: string;
    onChange: (value: string) => void;
}

interface ShadowState {
    enabled: boolean;
    inset: boolean;
    x: number;
    y: number;
    blur: number;
    spread: number;
    color: string;
}

const parseShadow = (str: string | undefined): ShadowState => {
    if (!str || str === 'none') {
        return { enabled: false, inset: false, x: 0, y: 4, blur: 12, spread: 0, color: 'rgba(0,0,0,0.15)' };
    }

    const isInset = str.includes('inset');
    const cleanStr = str.replace('inset', '').trim();

    // Simple parsing for "x y blur spread color"
    // This regex matches colors like rgba(..), rgb(..), #..., or names, assuming they are at the end or beginning.
    // Standardizing on "x y blur spread color"

    // Extract color first (it can contain spaces within rgba)
    let color = 'rgba(0,0,0,0.15)';
    let numsPart = cleanStr;

    const colorMatch = cleanStr.match(/(rgba?\(.*?\)|#[a-fA-F0-9]+|[a-z]+)/);
    if (colorMatch) {
        color = colorMatch[0];
        numsPart = cleanStr.replace(color, '').trim();
    }

    // Extract numbers
    const params = numsPart.split(/\s+/).map(p => parseFloat(p) || 0);

    return {
        enabled: true,
        inset: isInset,
        x: params[0] || 0,
        y: params[1] || 0,
        blur: params[2] || 0,
        spread: params[3] || 0,
        color: color
    };
};

export const ShadowControl: React.FC<ShadowControlProps> = ({ value, onChange }) => {
    const [state, setState] = useState<ShadowState>(parseShadow(value));
    const [showColorPicker, setShowColorPicker] = useState(false);
    const colorBtnRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setState(parseShadow(value));
    }, [value]);

    const updateShadow = (newState: Partial<ShadowState>) => {
        const next = { ...state, ...newState };
        setState(next);

        if (!next.enabled) {
            onChange('none');
            return;
        }

        // Construct string
        const parts = [
            next.inset ? 'inset' : '',
            `${next.x}px`,
            `${next.y}px`,
            `${next.blur}px`,
            `${next.spread}px`,
            next.color
        ].filter(Boolean);

        onChange(parts.join(' '));
    };

    const toggle = () => updateShadow({ enabled: !state.enabled });

    return (
        <div className="bg-gray-50/50 rounded-lg border border-gray-100 p-3">
            {/* Header / Toggle */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Layers size={14} className="text-violet-500" />
                    <span className="text-xs font-bold text-gray-700">تفعيل الظل</span>
                </div>
                <div
                    onClick={toggle}
                    className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${state.enabled ? 'bg-violet-600' : 'bg-gray-300'}`}
                >
                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all shadow-sm ${state.enabled ? 'left-6' : 'left-1'}`}></div>
                </div>
            </div>

            {state.enabled && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">

                    {/* Style (Mode) */}
                    <div className="flex bg-gray-200 p-0.5 rounded text-[10px] font-bold">
                        <button
                            className={`flex-1 py-1 rounded shadow-sm transition-all ${!state.inset ? 'bg-white text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => updateShadow({ inset: false })}
                        >
                            خارجي (Outer)
                        </button>
                        <button
                            className={`flex-1 py-1 rounded shadow-sm transition-all ${state.inset ? 'bg-white text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => updateShadow({ inset: true })}
                        >
                            داخلي (Inner)
                        </button>
                    </div>

                    {/* Offset X / Y */}
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-[10px] text-gray-400 mb-1 block flex items-center gap-1"><Move size={10} /> أفقي (X)</label>
                            <input
                                type="range" min="-20" max="20"
                                value={state.x}
                                onChange={(e) => updateShadow({ x: parseInt(e.target.value) })}
                                className="w-full accent-violet-600 h-1 bg-gray-200 rounded cursor-pointer"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] text-gray-400 mb-1 block flex items-center gap-1"><Move size={10} className="rotate-90" /> عمودي (Y)</label>
                            <input
                                type="range" min="-20" max="20"
                                value={state.y}
                                onChange={(e) => updateShadow({ y: parseInt(e.target.value) })}
                                className="w-full accent-violet-600 h-1 bg-gray-200 rounded cursor-pointer"
                            />
                        </div>
                    </div>

                    {/* Blur / Spread */}
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-[10px] text-gray-400 mb-1 block flex items-center gap-1"><Droplet size={10} /> ضبابية</label>
                            <input
                                type="range" min="0" max="50"
                                value={state.blur}
                                onChange={(e) => updateShadow({ blur: parseInt(e.target.value) })}
                                className="w-full accent-violet-600 h-1 bg-gray-200 rounded cursor-pointer"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] text-gray-400 mb-1 block flex items-center gap-1"><Maximize size={10} /> تشتت</label>
                            <input
                                type="range" min="-10" max="30"
                                value={state.spread}
                                onChange={(e) => updateShadow({ spread: parseInt(e.target.value) })}
                                className="w-full accent-violet-600 h-1 bg-gray-200 rounded cursor-pointer"
                            />
                        </div>
                    </div>

                    {/* Color */}
                    <div className="flex items-center justify-between border-t border-gray-200 pt-2">
                        <span className="text-[10px] font-bold text-gray-500 flex items-center gap-1"><Sun size={12} /> لون الظل</span>
                        <button
                            ref={colorBtnRef}
                            onClick={() => setShowColorPicker(!showColorPicker)}
                            className="w-16 h-6 rounded border border-gray-300 shadow-sm relative overflow-hidden"
                        >
                            <div className="absolute inset-0" style={{ backgroundImage: 'conic-gradient(#eee 0.25turn, transparent 0.25turn 0.5turn, #eee 0.5turn 0.75turn, transparent 0.75turn)', backgroundSize: '6px 6px' }}></div>
                            <div className="absolute inset-0" style={{ backgroundColor: state.color }}></div>
                        </button>
                    </div>

                    {showColorPicker && (
                        <ColorPicker
                            color={state.color}
                            onChange={(c) => updateShadow({ color: c })}
                            onClose={() => setShowColorPicker(false)}
                            anchorRect={colorBtnRef.current?.getBoundingClientRect()}
                        />
                    )}

                </div>
            )}
        </div>
    );
};
