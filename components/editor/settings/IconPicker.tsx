import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { Search } from 'lucide-react';

// 1. Define Pinned Icons (The 'Important' ones)
const POPULAR_ICONS = [
    'Check', 'CheckCircle', 'CheckSquare', // Checkmarks
    'Circle', 'Dot', 'Square',            // Dots/Shapes
    'ArrowRight', 'ChevronRight', 'Play', // Pointers
    'Star', 'Heart', 'ThumbsUp',          // Feedback
    'X', 'Info', 'AlertTriangle'          // Status
];

// 2. Get all Lucide Icon Names
const ALL_ICON_NAMES = Object.keys(Icons);

export const IconPicker = ({ value, onChange }: any) => {
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    // Filter icons based on search
    const filteredIcons = ALL_ICON_NAMES.filter(name =>
        name.toLowerCase().includes(search.toLowerCase())
    ).slice(0, 50); // Limit to 50 results for performance

    // Render the selected icon
    // @ts-ignore
    const SelectedIcon = Icons[value] || Icons.Star;

    return (
        <div className='relative'>
            {/* Trigger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className='flex items-center justify-between w-full border rounded p-2 bg-white hover:border-purple-500 transition'
            >
                <div className='flex items-center gap-2'>
                    <div className='p-1 bg-purple-50 rounded text-purple-600'>
                        <SelectedIcon size={18} />
                    </div>
                    <span className='text-xs font-mono'>{value || 'Select Icon'}</span>
                </div>
                <span className='text-[10px] text-slate-400'>Change ▾</span>
            </button>

            {/* The Dropdown Panel */}
            {isOpen && (
                <div className='absolute z-50 top-full left-0 right-0 mt-2 bg-white border rounded-lg shadow-xl p-3 w-[260px] max-h-[300px] overflow-y-auto'>

                    {/* Search Bar */}
                    <div className='relative mb-3'>
                        <Search size={12} className='absolute left-2 top-2 text-slate-400' />
                        <input
                            type='text'
                            placeholder='Search icons...'
                            className='w-full border rounded pl-8 p-1.5 text-xs bg-slate-50 focus:bg-white transition'
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Section: Popular */}
                    {!search && (
                        <div className='mb-4'>
                            <span className='text-[10px] font-bold text-slate-400 mb-2 block'>POPULAR</span>
                            <div className='grid grid-cols-5 gap-2'>
                                {POPULAR_ICONS.map(iconName => {
                                    // @ts-ignore
                                    const Icon = Icons[iconName];
                                    if (!Icon) return null;
                                    return (
                                        <button key={iconName} onClick={() => { onChange(iconName); setIsOpen(false); }}
                                            className={`p-1.5 rounded hover:bg-purple-100 flex justify-center ${value === iconName ? 'bg-purple-100 text-purple-600' : 'text-slate-600'}`}>
                                            <Icon size={18} />
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {/* Section: All / Results */}
                    <div>
                        <span className='text-[10px] font-bold text-slate-400 mb-2 block'>{search ? 'RESULTS' : 'ALL ICONS'}</span>
                        <div className='grid grid-cols-5 gap-2'>
                            {filteredIcons.map(iconName => {
                                // @ts-ignore
                                const Icon = Icons[iconName];
                                if (!Icon) return null;
                                return (
                                    <button key={iconName} onClick={() => { onChange(iconName); setIsOpen(false); }}
                                        className='p-1.5 rounded hover:bg-slate-100 flex justify-center text-slate-600' title={iconName}>
                                        <Icon size={18} />
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
