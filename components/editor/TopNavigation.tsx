import React from 'react';
import { ArrowRight, Monitor, Save, Undo2, Redo2 } from 'lucide-react';

interface TopNavigationProps {
    onBack: () => void;
    onSave: () => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

export const TopNavigation = ({ onBack, onSave, onUndo, onRedo, canUndo, canRedo }: TopNavigationProps) => {
    return (
        <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white z-40 shadow-sm relative flex-shrink-0">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded text-slate-500"><ArrowRight size={20} /></button>
                <div className="flex gap-1">
                    <button className="p-2 rounded bg-purple-50 text-purple-600"><Monitor size={18} /></button>
                </div>
            </div>

            <div className="flex items-center gap-3">
                {/* Undo / Redo Controls */}
                <div className="flex items-center gap-1 mx-4 bg-slate-100 p-1 rounded-md" dir="ltr">
                    <button
                        onClick={onUndo}
                        disabled={!canUndo}
                        className={`p-2 rounded hover:bg-white hover:shadow-sm transition ${!canUndo ? 'opacity-30 cursor-not-allowed' : 'text-slate-700'}`}
                        title="Undo (Ctrl+Z)"
                    >
                        <Undo2 size={18} />
                    </button>

                    <div className="w-px h-4 bg-slate-300"></div>

                    <button
                        onClick={onRedo}
                        disabled={!canRedo}
                        className={`p-2 rounded hover:bg-white hover:shadow-sm transition ${!canRedo ? 'opacity-30 cursor-not-allowed' : 'text-slate-700'}`}
                        title="Redo (Ctrl+Y)"
                    >
                        <Redo2 size={18} />
                    </button>
                </div>

                <button onClick={onSave} className="flex items-center gap-2 px-4 py-1.5 text-sm font-bold text-white bg-purple-600 rounded-md hover:bg-purple-700 shadow-sm transition-all hover:translate-y-px">
                    <Save size={16} /> <span>حفظ</span>
                </button>
            </div>
        </div>
    );
};
