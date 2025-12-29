import React from 'react';
const SHADOWS = [
    { label: 'بلا ظل (None)', value: 'none' },
    { label: 'ناعم (Soft)', value: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' },
    { label: 'متوسط (Medium)', value: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' },
    { label: 'قوي (Hard)', value: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' },
    { label: 'داخلي (Inset)', value: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)' }
];
export const ShadowControl = ({ value, onChange }: any) => (
    <div className='flex flex-col gap-2'>
        <label className='text-[10px] uppercase font-bold text-slate-500 tracking-wider'>الظل (Shadow)</label>
        <select value={value || 'none'} onChange={(e) => onChange(e.target.value)}
            className='w-full p-2 border rounded text-xs bg-white focus:ring-2 focus:ring-purple-500 outline-none'>
            {SHADOWS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
    </div>
);
