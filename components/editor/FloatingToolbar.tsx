import React from 'react';
import { Settings, Copy, Trash2, GripHorizontal } from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';

interface FloatingToolbarProps {
    element: any;
    onEdit: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
}

export const FloatingToolbar = ({ element, onEdit, onDuplicate, onDelete }: FloatingToolbarProps) => {

    const { attributes, listeners, setNodeRef } = useDraggable({
        id: element.id,
        data: { type: element.type, isExisting: true }
    });

    const getColor = () => {
        const type = element.type?.toLowerCase() || '';
        if (type === 'section') return 'bg-green-500';
        if (type.includes('row')) return 'bg-blue-500';
        return 'bg-orange-500';
    };

    const baseColor = getColor();
    const label = element.type?.toUpperCase() || 'ELEMENT';

    return (
        <div
            className={`absolute -top-7 right-0 h-7 flex items-center text-white text-xs font-bold shadow-sm rounded-t-sm z-[60] ${baseColor} select-none`}
            onClick={(e) => e.stopPropagation()}
        >
            {/* Drag Handle Button */}
            <button
                ref={setNodeRef}
                {...listeners}
                {...attributes}
                className="cursor-move hover:text-white px-2 flex items-center gap-1 h-full focus:outline-none hover:bg-white/10 transition-colors border-r border-white/10"
                title="Drag to Reorder"
            >
                <GripHorizontal size={14} />
                <span className="tracking-wide">{label}</span>
            </button>

            {/* Actions */}
            <div className="flex h-full items-center border-l border-white/20">
                <button
                    onClick={(e) => { e.stopPropagation(); onEdit(); }}
                    className="h-full px-2.5 hover:bg-white/20 flex items-center justify-center transition focus:outline-none"
                    title="Settings"
                >
                    <Settings size={13} strokeWidth={2.5} />
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
                    className="h-full px-2.5 hover:bg-white/20 flex items-center justify-center transition focus:outline-none"
                    title="Duplicate"
                >
                    <Copy size={13} strokeWidth={2.5} />
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="h-full px-2.5 hover:bg-red-600 transition flex items-center justify-center rounded-tr-sm focus:outline-none"
                    title="Delete"
                >
                    <Trash2 size={13} strokeWidth={2.5} />
                </button>
            </div>
        </div>
    );
};
