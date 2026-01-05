import React, { useState } from 'react';
import { ArrowRight, Monitor, Save, Undo2, Redo2, Smartphone, Loader2, ChevronDown, Check } from 'lucide-react';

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
    // Page Selector Props
    funnelPages?: any[];
    activePage?: any;
    onChangePage?: (pageId: string) => void;
}

export const TopNavigation = ({
    onBack,
    onSave,
    isSaving = false,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    viewMode,
    onChangeView,
    funnelPages = [],
    activePage,
    onChangePage
}: TopNavigationProps) => {
    const [isPageMenuOpen, setIsPageMenuOpen] = useState(false);

    return (
        <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white z-40 shadow-sm relative shrink-0">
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

            {/* PAGE SELECTOR (CENTER) */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                {activePage && funnelPages.length > 0 && (
                    <div className="relative">
                        <button
                            onClick={() => setIsPageMenuOpen(!isPageMenuOpen)}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-200 font-semibold text-slate-700 text-sm"
                        >
                            <span>{activePage.name || 'Untitled Page'}</span>
                            <ChevronDown size={16} className={`text-slate-400 transition-transform ${isPageMenuOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isPageMenuOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-40"
                                    onClick={() => setIsPageMenuOpen(false)}
                                ></div>
                                <div className="absolute top-full mt-2 w-56 bg-white rounded-xl shadow-xl z-50 border border-slate-100 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                                    <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50 border-b border-slate-50 mb-1">
                                        خطوات الفانل (Steps)
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                                        {funnelPages.map((page: any) => (
                                            <button
                                                key={page.id}
                                                onClick={() => {
                                                    if (onChangePage) onChangePage(page.id);
                                                    setIsPageMenuOpen(false);
                                                }}
                                                className={`w-full text-right px-4 py-2.5 text-sm flex items-center justify-between hover:bg-purple-50 transition-colors ${activePage.id === page.id ? 'bg-purple-50 text-purple-700 font-bold' : 'text-slate-600'}`}
                                            >
                                                <span className="truncate">{page.name}</span>
                                                {activePage.id === page.id && <Check size={14} className="text-purple-600 shrink-0 ml-2" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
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
