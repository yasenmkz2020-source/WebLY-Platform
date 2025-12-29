import React from 'react';
import { SpacingControl } from './SpacingControl';
import { VisibilityControl } from './VisibilityControl';
import { BorderControl } from './BorderControl';
import { ShadowControl } from './ShadowControl';
import { Square, LayoutGrid, Monitor } from 'lucide-react';

export const CommonSettings = ({ styles, onChange }: any) => {
    const update = (newStyles: any) => onChange(newStyles);

    return (
        <div className='flex flex-col gap-6 pt-5'>
            {/* Borders & Shadows */}
            <div className='border-b border-slate-100 pb-5'>
                <h4 className='font-bold text-sm mb-4 flex items-center gap-2 text-slate-800'>
                    <Square size={16} className='text-purple-600' /> الحدود والظلال (Borders & Shadows)
                </h4>
                <BorderControl styles={styles} onChange={update} />
                <div className='h-4'></div>
                <ShadowControl value={styles.boxShadow || ''} onChange={(val: string) => update({ boxShadow: val })} />
            </div>

            {/* Spacing */}
            <div className='border-b border-slate-100 pb-5'>
                <h4 className='font-bold text-sm mb-4 flex items-center gap-2 text-slate-800'>
                    <LayoutGrid size={16} className='text-purple-600' /> المسافات (Spacing)
                </h4>
                <SpacingControl label='Margin (خارجي)' values={styles} prefix="margin" onChange={update} />
            </div>

            {/* Visibility */}
            <div>
                <h4 className='font-bold text-sm mb-4 flex items-center gap-2 text-slate-800'>
                    <Monitor size={16} className='text-purple-600' /> الظهور (Visibility)
                </h4>
                <VisibilityControl values={{ hideDesktop: styles.hideDesktop, hideMobile: styles.hideMobile }} onChange={update} />
            </div>
        </div>
    );
};
