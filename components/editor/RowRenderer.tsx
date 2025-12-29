import React from 'react';
import { Columns, Grid, Box } from 'lucide-react';
import { FunnelBlock } from '../../types';

export const RowRenderer = ({ block, isSelected }: { block: FunnelBlock, isSelected: boolean }) => {
    // Determine columns based on type
    const colCount = block.type === 'row-2' ? 2 : block.type === 'row-3' ? 3 : 1;

    return (
        <div className={`
            w-full py-8 px-4 transition-all rounded-md
            ${isSelected ? 'border-2 border-blue-500 bg-blue-50/10' : 'border border-dashed border-slate-300 hover:border-blue-300'}
        `}>
            {/* Visual Header */}
            <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold flex items-center gap-1">
                    {colCount === 1 ? <Box size={12} /> : <Columns size={12} />}
                    {block.type === 'row-2' ? '2 Columns Row' : block.type === 'row-3' ? '3 Columns Row' : 'Row Container'}
                </span>
            </div>

            {/* Columns Grid */}
            <div className={`grid gap-4 ${colCount === 2 ? 'grid-cols-2' : colCount === 3 ? 'grid-cols-3' : 'grid-cols-1'}`}>
                {Array.from({ length: colCount }).map((_, i) => (
                    <div key={i} className="min-h-[120px] bg-slate-50 border border-dashed border-slate-200 rounded flex flex-col items-center justify-center text-slate-300 hover:bg-slate-100 transition-colors">
                        <Box size={24} className="mb-2 opacity-50" />
                        <span className="text-xs font-medium">Drop Content</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
