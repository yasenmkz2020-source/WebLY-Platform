import React from 'react';
export const BorderControl = ({ styles, onChange }: any) => (
    <div className='flex flex-col gap-3'>
        <div className='flex gap-2'>
            {/* Style Dropdown */}
            <select value={styles.borderStyle || 'none'} onChange={(e) => onChange({ borderStyle: e.target.value })}
                className='flex-1 p-1.5 text-xs border rounded bg-white outline-none'>
                <option value='none'>None</option>
                <option value='solid'>Solid (متصل)</option>
                <option value='dashed'>Dashed (متقطع)</option>
                <option value='dotted'>Dotted (نقطي)</option>
            </select>
            {/* Color Picker */}
            <input type='color' value={styles.borderColor || '#000000'}
                onChange={(e) => onChange({ borderColor: e.target.value })}
                className='w-8 h-8 rounded border cursor-pointer p-0' />
        </div>
        {styles.borderStyle && styles.borderStyle !== 'none' && (
            <div className='grid grid-cols-2 gap-3'>
                <div>
                    <label className='text-[10px] text-slate-500 mb-1 block'>Width: {parseInt(styles.borderWidth) || 0}px</label>
                    <input type='range' min='0' max='20' className='w-full accent-purple-600'
                        value={parseInt(styles.borderWidth) || 0}
                        onChange={(e) => onChange({ borderWidth: e.target.value + 'px' })} />
                </div>
                <div>
                    <label className='text-[10px] text-slate-500 mb-1 block'>Radius: {parseInt(styles.borderRadius) || 0}px</label>
                    <input type='range' min='0' max='50' className='w-full accent-purple-600'
                        value={parseInt(styles.borderRadius) || 0}
                        onChange={(e) => onChange({ borderRadius: e.target.value + 'px' })} />
                </div>
            </div>
        )}
    </div>
);
