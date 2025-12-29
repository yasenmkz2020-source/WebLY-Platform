import React from 'react';
import { ArrowRight, Monitor, Save, Undo2, Redo2, Smartphone, Loader2 } from 'lucide-react';

interface TopNavigationProps {
    onBack: () => void;
    onSave: () => void;
    isSaving: boolean;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    viewMode: 'desktop' | 'mobile';
    onChangeView: (mode: 'desktop' | 'mobile') => void;
}

export const TopNavigation = ({ onBack, onSave, isSaving = false, onUndo, onRedo, canUndo, canRedo, viewMode, onChangeView }: TopNavigationProps) => {
    return (
        <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white z-40 shadow-sm relative flex-shrink-0">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded text-slate-500"><ArrowRight size={20} /></button>

                <div className="h-6 w-px bg-slate-200 mx-1"></div>

                <div className='flex bg-slate-100 p-1 rounded-lg'>
                    <button
                        onClick={() => onChangeView('desktop')}
                        className={`p-2 rounded transition ${viewMode === 'desktop' ? 'bg-white shadow text-purple-600' : 'text-slate-500'}`}
                    >
                        <Monitor size={18} />
                    </button>
                    <button
                        onClick={() => onChangeView('mobile')}
                        className={`p-2 rounded transition ${viewMode === 'mobile' ? 'bg-white shadow text-purple-600' : 'text-slate-500'}`}
                    >
                        <Smartphone size={18} />
                    </button>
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

                <button
                    onClick={onSave}
                    disabled={isSaving}
                    className={`
                      flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-all
                      ${isSaving ? 'bg-purple-300 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg hover:shadow-purple-500/30'}
                   `}
                >
                    {isSaving ? (
                        <>
                            <Loader2 size={18} className='animate-spin' />
                            <span>جاري الحفظ...</span>
                        </>
                    ) : (
                        <>
                            <Save size={18} />
                            <span>حفظ (Save)</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};
