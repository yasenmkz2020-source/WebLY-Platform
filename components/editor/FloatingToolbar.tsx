import React from 'react';
import { Trash2, Copy, ArrowUp, Bold, Italic, AlignLeft, AlignCenter, AlignRight, Palette } from 'lucide-react';
import { FunnelBlock } from '../../types';

interface FloatingToolbarProps {
    element: FunnelBlock;
    onUpdate: (updates: Partial<FunnelBlock>) => void;
    onDelete: () => void;
    onDuplicate: () => void;
    onSelectParent?: () => void;
}

export const FloatingToolbar = ({ element, onUpdate, onDelete, onDuplicate, onSelectParent }: FloatingToolbarProps) => {

    const updateStyle = (key: string, value: any) => {
        onUpdate({ style: { ...element.style, [key]: value } });
    };

    const updateContent = (key: string, value: any) => {
        // Helper to safely update content object
        const currentContent = (typeof element.content === 'object' && !Array.isArray(element.content))
            ? element.content
            : {};

        // For Sections/Rows, 'content' might be array or cols. 
        // But Toolbar context (Image width) usually targets Leaf elements content.
        // If generic update is needed, we assume 'content' supports the key.

        onUpdate({ content: { ...currentContent, [key]: value } });
    };

    return (
        <div className="absolute -top-12 left-0 z-[100] bg-slate-900 text-white rounded-md shadow-2xl flex items-center p-1.5 gap-1 animate-in fade-in slide-in-from-bottom-2 duration-200 border border-slate-700 select-none" onClick={e => e.stopPropagation()}>
            {/* Actions */}
            <button onClick={onDelete} className="p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded text-slate-400 transition-colors" title="Delete">
                <Trash2 size={15} />
            </button>
            <button onClick={onDuplicate} className="p-1.5 hover:bg-slate-700 rounded text-slate-300 hover:text-white transition-colors" title="Duplicate">
                <Copy size={15} />
            </button>
            {onSelectParent && (
                <button onClick={onSelectParent} className="p-1.5 hover:bg-slate-700 rounded text-slate-300 hover:text-white transition-colors" title="Select Parent">
                    <ArrowUp size={15} />
                </button>
            )}

            <div className="w-px h-4 bg-slate-700 mx-1"></div>

            {/* Context Logic */}
            {(element.type === 'text' || element.type === 'headline' || element.type === 'paragraph' || element.type === 'subheadline' || element.type === 'list') && (
                <>
                    <button onClick={() => updateStyle('fontWeight', element.style?.fontWeight === 'bold' ? 'normal' : 'bold')} className={`p-1.5 hover:bg-slate-700 rounded transition-colors ${element.style?.fontWeight === 'bold' ? 'bg-slate-700 text-blue-400' : 'text-slate-300'}`}>
                        <Bold size={15} />
                    </button>
                    <button onClick={() => updateStyle('fontStyle', element.style?.fontStyle === 'italic' ? 'normal' : 'italic')} className={`p-1.5 hover:bg-slate-700 rounded transition-colors ${element.style?.fontStyle === 'italic' ? 'bg-slate-700 text-blue-400' : 'text-slate-300'}`}>
                        <Italic size={15} />
                    </button>
                    <div className="w-px h-4 bg-slate-700 mx-1"></div>
                    <button onClick={() => updateStyle('textAlign', 'left')} className={`p-1.5 hover:bg-slate-700 rounded transition-colors ${element.style?.textAlign === 'left' ? 'bg-slate-700 text-white' : 'text-slate-300'}`}><AlignLeft size={15} /></button>
                    <button onClick={() => updateStyle('textAlign', 'center')} className={`p-1.5 hover:bg-slate-700 rounded transition-colors ${element.style?.textAlign === 'center' ? 'bg-slate-700 text-white' : 'text-slate-300'}`}><AlignCenter size={15} /></button>
                    <button onClick={() => updateStyle('textAlign', 'right')} className={`p-1.5 hover:bg-slate-700 rounded transition-colors ${element.style?.textAlign === 'right' ? 'bg-slate-700 text-white' : 'text-slate-300'}`}><AlignRight size={15} /></button>
                </>
            )}

            {(element.type === 'image' || element.type === 'video') && (
                <div className="flex gap-1">
                    <button onClick={() => updateStyle('width', '25%')} className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 hover:bg-slate-700 rounded border border-slate-700">25%</button>
                    <button onClick={() => updateStyle('width', '50%')} className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 hover:bg-slate-700 rounded border border-slate-700">50%</button>
                    <button onClick={() => updateStyle('width', '100%')} className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 hover:bg-slate-700 rounded border border-slate-700">100%</button>
                </div>
            )}

            {(element.type === 'section' || element.type.startsWith('row')) && (
                <button className="p-1.5 hover:bg-slate-700 rounded flex items-center gap-1 text-slate-300">
                    <Palette size={15} />
                </button>
            )}
        </div>
    );
};
