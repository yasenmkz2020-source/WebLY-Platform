import React from 'react';
import { AlignLeft, AlignCenter, AlignRight, AlignJustify, Bold, Italic, Underline } from 'lucide-react';

export const TypographyControl = ({ styles, onChange }: any) => {
    const update = (key: string, val: string) => onChange({ ...styles, [key]: val });
    const getVal = (key: string, def: string) => styles?.[key] || def;

    return (
        <div className="flex flex-col gap-4">
            {/* Font Size & Line Height */}
            <div className='grid grid-cols-2 gap-3'>
                <div>
                    <label className='text-[10px] font-bold text-slate-500 mb-1 block'>Size (px)</label>
                    <input type='number' className='w-full border rounded p-1 text-xs'
                        value={parseInt(getVal('fontSize', '16'))}
                        onChange={(e) => update('fontSize', e.target.value + 'px')} />
                </div>
                <div>
                    <label className='text-[10px] font-bold text-slate-500 mb-1 block'>Line Height</label>
                    <input type='number' step='0.1' className='w-full border rounded p-1 text-xs'
                        value={getVal('lineHeight', '1.5')}
                        onChange={(e) => update('lineHeight', e.target.value)} />
                </div>
            </div>

            {/* Styles & Weight */}
            <div className='flex gap-2'>
                <button onClick={() => update('fontWeight', getVal('fontWeight', 'normal') === 'bold' ? 'normal' : 'bold')}
                    className={`p-2 border rounded ${getVal('fontWeight', 'normal') === 'bold' ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-white'}`}>
                    <Bold size={16} />
                </button>
                <button onClick={() => update('fontStyle', getVal('fontStyle', 'normal') === 'italic' ? 'normal' : 'italic')}
                    className={`p-2 border rounded ${getVal('fontStyle', 'normal') === 'italic' ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-white'}`}>
                    <Italic size={16} />
                </button>
                <button onClick={() => update('textDecoration', getVal('textDecoration', 'none') === 'underline' ? 'none' : 'underline')}
                    className={`p-2 border rounded ${getVal('textDecoration', 'none') === 'underline' ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-white'}`}>
                    <Underline size={16} />
                </button>

                {/* Color Picker */}
                <div className='flex-1 flex items-center justify-end gap-2 border rounded px-2 bg-slate-50'>
                    <span className='text-[10px] text-slate-400'>Color</span>
                    <input type='color' value={getVal('color', '#000000')}
                        onChange={(e) => update('color', e.target.value)}
                        className='w-6 h-6 rounded cursor-pointer border-none bg-transparent' />
                </div>
            </div>
        </div>
    );
};
