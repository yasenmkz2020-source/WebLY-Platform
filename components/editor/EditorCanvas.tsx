import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { BlockRenderer } from './BlockRenderer';
import { Trash2, PlusCircle } from 'lucide-react';
import { FunnelBlock } from '../../types';

interface EditorCanvasProps {
    elements: FunnelBlock[];
    onSelectElement: (id: string) => void;
    selectedId: string | null;
    onDeleteElement: (id: string) => void;
    onUpdateElement?: (id: string, updates: Partial<FunnelBlock>) => void;
    onDuplicateElement?: (id: string) => void;
    viewMode: 'desktop' | 'mobile';
}

export const EditorCanvas = ({ elements, onSelectElement, selectedId, onDeleteElement, onUpdateElement, onDuplicateElement, viewMode }: EditorCanvasProps) => {
    const safeElements = elements || [];
    const { setNodeRef, isOver } = useDroppable({
        id: 'funnel-editor-canvas',
    });

    return (
        <div
            ref={setNodeRef}
            className={`
                transition-all duration-300 ease-in-out mx-auto bg-white shadow-xl
                ${viewMode === 'mobile'
                    ? 'w-[375px] min-h-[667px] h-fit border-x-12 border-y-12 border-slate-800 rounded-[3rem] my-8 overflow-hidden relative'
                    : 'w-full min-h-[100vh] pb-40 rounded-sm'}
                ${isOver ? 'bg-purple-50 ring-4 ring-purple-100' : ''}
            `}
        >
            {safeElements.length === 0 && (
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center mx-4 my-auto max-w-full mt-20">
                    <div className="text-slate-400 mb-2">
                        <PlusCircle size={32} className="mx-auto mb-2 opacity-50" />
                        <span className="font-bold">ابدأ البناء (Start Building)</span>
                    </div>
                    <p className="text-xs text-slate-400">اسحب "قسم" هنا للبدء (Drag a Section here)</p>
                </div>
            )}

            {safeElements.length > 0 && (
                <div className={`flex flex-col relative h-full ${viewMode === 'mobile' ? 'pt-14 px-2 pb-10' : ''}`}>
                    {safeElements.map((element) => (
                        <div key={element.id} className="relative group/top">
                            <BlockRenderer
                                block={element}
                                selectedId={selectedId}
                                onSelectElement={onSelectElement}
                                onUpdateElement={onUpdateElement}
                                onDeleteElement={onDeleteElement}
                                onDuplicateElement={onDuplicateElement}
                            />

                            {/* Top Level Delete Action Backup */}
                            {selectedId === element.id && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteElement(element.id);
                                    }}
                                    className="absolute -left-12 top-4 bg-white text-red-500 border border-slate-200 p-2 rounded-full shadow-md hover:bg-red-50 z-50 transition-all hover:scale-110 opacity-0 group-hover/top:opacity-100"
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
