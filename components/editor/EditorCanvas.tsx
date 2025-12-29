import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { BlockRenderer } from './BlockRenderer';
import { Trash2 } from 'lucide-react';
import { FunnelBlock } from '../../types';

interface EditorCanvasProps {
    elements: FunnelBlock[];
    onSelectElement: (id: string) => void;
    selectedId: string | null;
    onDeleteElement: (id: string) => void;
    onUpdateElement?: (id: string, updates: Partial<FunnelBlock>) => void;
    onDuplicateElement?: (id: string) => void;
}

export const EditorCanvas = ({ elements, onSelectElement, selectedId, onDeleteElement, onUpdateElement, onDuplicateElement }: EditorCanvasProps) => {
    const { setNodeRef, isOver } = useDroppable({
        id: 'editor-canvas',
    });

    return (
        <div
            ref={setNodeRef}
            className={`
                w-full min-h-full transition-colors duration-200 p-8
                ${isOver ? 'bg-purple-50 ring-4 ring-purple-100 scale-[1.002]' : 'bg-transparent'}
            `}
        >
            {elements.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-300 rounded-lg min-h-[400px]">
                    <div className="text-xl font-bold mb-2">Start Building</div>
                    <p className="mb-4">Drag 'Section' here to begin</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4 pb-20 relative">
                    {elements.map((element) => (
                        <div key={element.id} className="relative group/top">
                            {/* Pass Update/Duplicate handlers down */}
                            <BlockRenderer
                                block={element}
                                selectedId={selectedId}
                                onSelectElement={onSelectElement}
                                onUpdateElement={onUpdateElement}
                                onDeleteElement={onDeleteElement} // Top level delete usually handled by wrapper, but standardizing
                                onDuplicateElement={onDuplicateElement}
                            />

                            {/* Top Level Delete Action for Sections (Legacy/Backup) */}
                            {selectedId === element.id && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteElement(element.id);
                                    }}
                                    className="absolute -left-12 top-4 bg-white text-red-500 border border-slate-200 p-2 rounded-full shadow-md hover:bg-red-50 z-50 transition-all hover:scale-110"
                                    title="Delete Section"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
