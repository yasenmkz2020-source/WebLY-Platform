import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

export const SpacingControl = ({ values, onChange, label, prefix = 'padding' }: any) => {
    // Helper to extract numeric value: '20px' -> '20'
    const getVal = (side: string) => {
        const key = `${prefix}${side.charAt(0).toUpperCase() + side.slice(1)}`;
        const val = values?.[key];
        return val ? parseInt(val) : '';
    };

    const handleChange = (side: string, val: string) => {
        const key = `${prefix}${side.charAt(0).toUpperCase() + side.slice(1)}`;
        onChange(key, val ? val + 'px' : undefined);
    };

    return (
        <div className='flex flex-col gap-2'>
            <span className='text-xs font-bold text-slate-700'>{label}</span>
            <div className='grid grid-cols-2 gap-2'>
                {/* Top */}
                <div className='flex items-center border rounded bg-slate-50 px-2'>
                    <ArrowUp size={12} className='text-slate-400' />
                    <input
                        type='number'
                        className='w-full bg-transparent p-1 text-xs outline-none'
                        placeholder='Top'
                        value={getVal('top')}
                        onChange={(e) => handleChange('top', e.target.value)}
                    />
                </div>
                {/* Bottom */}
                <div className='flex items-center border rounded bg-slate-50 px-2'>
                    <ArrowDown size={12} className='text-slate-400' />
                    <input
                        type='number'
                        className='w-full bg-transparent p-1 text-xs outline-none'
                        placeholder='Bottom'
                        value={getVal('bottom')}
                        onChange={(e) => handleChange('bottom', e.target.value)}
                    />
                </div>
                {/* Left */}
                <div className='flex items-center border rounded bg-slate-50 px-2'>
                    <ArrowLeft size={12} className='text-slate-400' />
                    <input
                        type='number'
                        className='w-full bg-transparent p-1 text-xs outline-none'
                        placeholder='Left'
                        value={getVal('left')}
                        onChange={(e) => handleChange('left', e.target.value)}
                    />
                </div>
                {/* Right */}
                <div className='flex items-center border rounded bg-slate-50 px-2'>
                    <ArrowRight size={12} className='text-slate-400' />
                    <input
                        type='number'
                        className='w-full bg-transparent p-1 text-xs outline-none'
                        placeholder='Right'
                        value={getVal('right')}
                        onChange={(e) => handleChange('right', e.target.value)}
                    />
                </div>
            </div>
        </div>
    );
};
