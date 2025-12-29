import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { BlockRenderer } from '../BlockRenderer';
import { FunnelBlock } from '../../types';

interface SectionElementProps {
    block: FunnelBlock;
    selectedId?: string | null;
    readOnly?: boolean;
    onSelectElement?: (id: string) => void;
    onUpdateElement?: (id: string, updates: Partial<FunnelBlock>) => void;
    onDeleteElement?: (id: string) => void;
    onDuplicateElement?: (id: string) => void;
}

export const SectionElement = ({ block, selectedId, readOnly, onSelectElement, onUpdateElement, onDeleteElement, onDuplicateElement }: SectionElementProps) => {
    const { id, content, style: styles } = block;
    const isSelected = !!selectedId && id === selectedId;

    const { setNodeRef, isOver } = useDroppable({
        id: id,
        disabled: !!readOnly,
        data: { type: 'section', accept: ['row-1', 'row-2', 'row-3'] }
    });

    return (
        <div
            ref={readOnly ? null : setNodeRef}
            className={`
                w-full relative transition-all
                ${!readOnly ? 'min-h-[150px] p-6 border-b border-dashed border-slate-200' : ''}
                ${!readOnly && isOver ? 'bg-green-50/50' : ''} 
            `}
            style={{
                ...styles,
                backgroundColor: styles?.backgroundColor || 'transparent'
            }}
        >
            {Array.isArray(content) && content.length > 0 ? (
                <div className={!readOnly ? "flex flex-col gap-4" : "flex flex-col"}>
                    {content.map((child: any) => (
                        <BlockRenderer
                            key={child.id}
                            block={child}
                            selectedId={selectedId}
                            readOnly={readOnly}
                            onSelectElement={onSelectElement}
                            onUpdateElement={onUpdateElement}
                            onDeleteElement={onDeleteElement}
                            onDuplicateElement={onDuplicateElement}
                        />
                    ))}
                </div>
            ) : (
                !readOnly && (
                    <div className='h-32 flex flex-col items-center justify-center text-slate-300 border border-dashed border-slate-200 rounded bg-slate-50/50 select-none pointer-events-none'>
                        <span className="text-xs font-bold uppercase mb-1">Section Container</span>
                        <span className="text-sm">Drop Rows Here</span>
                    </div>
                )
            )}
        </div>
    );
};
