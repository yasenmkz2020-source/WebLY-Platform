import React from 'react';
import { Monitor, Smartphone } from 'lucide-react';
export const VisibilityControl = ({ values, onChange }: any) => (
    <div className='flex flex-col gap-2'>
        <label className='text-[10px] uppercase font-bold text-slate-500 tracking-wider'>إظهار على (Show On)</label>
        <div className='flex gap-2'>
            {/* Desktop Toggle */}
            <button onClick={() => onChange({ hideDesktop: !values?.hideDesktop })}
                className={`flex-1 flex items-center justify-center gap-2 p-2 rounded border transition-all ${!values?.hideDesktop ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-slate-50 text-slate-400'}`}>
                <Monitor size={14} /> <span className='text-xs font-bold'>Desktop</span>
            </button>
            {/* Mobile Toggle */}
            <button onClick={() => onChange({ hideMobile: !values?.hideMobile })}
                className={`flex-1 flex items-center justify-center gap-2 p-2 rounded border transition-all ${!values?.hideMobile ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-slate-50 text-slate-400'}`}>
                <Smartphone size={14} /> <span className='text-xs font-bold'>Mobile</span>
            </button>
        </div>
    </div>
);
