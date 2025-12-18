import React, { useState, useEffect } from 'react';
import { Minimize2, Maximize2, MoveVertical, MoveHorizontal } from 'lucide-react';

interface SpacingControlProps {
    padding?: string;
    margin?: string;
    onChange: (key: 'style.padding' | 'style.margin', value: string) => void;
}

const parseValue = (val: string | undefined): { v: number, h: number } => {
    if (!val) return { v: 0, h: 0 };
    const parts = val.replace(/px/g, '').split(' ').map(Number);
    if (parts.length === 1) return { v: parts[0], h: parts[0] };
    if (parts.length >= 2) return { v: parts[0], h: parts[1] };
    return { v: 0, h: 0 };
};

export const SpacingControl: React.FC<SpacingControlProps> = ({ padding, margin, onChange }) => {
    const [pValues, setPValues] = useState(parseValue(padding || '10px 10px'));
    const [mValues, setMValues] = useState(parseValue(margin || '0px 0px'));

    useEffect(() => {
        setPValues(parseValue(padding));
    }, [padding]);

    useEffect(() => {
        setMValues(parseValue(margin));
    }, [margin]);

    const handlePChange = (axis: 'v' | 'h', val: string) => {
        const num = parseInt(val) || 0;
        const newV = axis === 'v' ? num : pValues.v;
        const newH = axis === 'h' ? num : pValues.h;
        setPValues({ v: newV, h: newH });
        onChange('style.padding', `${newV}px ${newH}px`);
    };

    const handleMChange = (axis: 'v' | 'h', val: string) => {
        const num = parseInt(val) || 0;
        const newV = axis === 'v' ? num : mValues.v;
        const newH = axis === 'h' ? num : mValues.h;
        setMValues({ v: newV, h: newH });
        onChange('style.margin', `${newV}px ${newH}px`);
    };

    const renderSlider = (
        label: string,
        icon: React.ReactNode,
        value: number,
        onChange: (val: string) => void,
        min: number = 0,
        max: number = 100
    ) => (
        <div className="flex items-center gap-2 mb-2">
            <div className="text-gray-400" title={label}>{icon}</div>
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="flex-1 accent-violet-600 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="w-8 text-right text-xs font-mono text-gray-500">{value}</div>
        </div>
    );

    return (
        <div className="bg-gray-50/50 rounded-lg p-3 border border-gray-100">
            {/* PADDING SECTION */}
            <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                    <Minimize2 size={14} className="text-violet-500" />
                    <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">الهوامش الداخلية (Padding)</span>
                </div>
                {renderSlider('Vertical Padding', <MoveVertical size={14} />, pValues.v, (v) => handlePChange('v', v))}
                {renderSlider('Horizontal Padding', <MoveHorizontal size={14} />, pValues.h, (v) => handlePChange('h', v))}
            </div>

            {/* MARGIN SECTION */}
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <Maximize2 size={14} className="text-orange-500" />
                    <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">الهوامش الخارجية (Margin)</span>
                </div>
                {renderSlider('Vertical Margin', <MoveVertical size={14} />, mValues.v, (v) => handleMChange('v', v))}
                {renderSlider('Horizontal Margin', <MoveHorizontal size={14} />, mValues.h, (v) => handleMChange('h', v))}
            </div>
        </div>
    );
};
