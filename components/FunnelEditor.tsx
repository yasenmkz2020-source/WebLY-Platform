
import React, { useState, useEffect } from 'react';
import {
    Eye, Save, ArrowRight as ArrowRightIcon, Undo, Redo,
    Monitor, Smartphone, Tablet, Plus,
    Image as ImageIcon, Type, Box,
    FormInput, Grid, Zap, Book, Move, Mail, ChevronDown
} from 'lucide-react';
import { FunnelData, FunnelPage, FunnelSection, FunnelBlock, SavedBlock, FunnelRow } from '../types';
import { SavedBlocksLibrary, saveToLibrary } from './SavedBlocksLibrary';
import { BlockRenderer } from './BlockRenderer';
import { BLOCK_SCHEMAS } from './BlockSchemas';
import { RowRenderer } from './RowRenderer';
import { SettingsPanel } from './SettingsPanel';
import { EditorProvider, useEditor } from './editor/EditorContext';

// MOCK DATA GENERATORS (Preserved)
const generateId = () => Math.random().toString(36).substr(2, 9);
const MOCK_SECTION_TEMPLATES: Record<string, Partial<FunnelSection>> = {
    'hero': { type: 'hero', style: { backgroundColor: '#ffffff', textColor: '#1f2937', paddingY: 'lg', textAlign: 'center' }, content: { headline: 'عنوان رئيسي جذاب', subheadline: 'وصف الصفحة', buttonText: 'دعوة لاتخاذ إجراء' }, blocks: [] },
    'features': { type: 'features', style: { backgroundColor: '#f9fafb', textColor: '#1f2937', paddingY: 'md', textAlign: 'center' }, content: { items: [{ title: 'ميزة 1', description: 'شرح', icon: 'Zap' }] }, blocks: [] },
    'generic': { type: 'section', style: { backgroundColor: '#ffffff', textColor: '#1f2937', paddingY: 'md', textAlign: 'center' }, content: {}, blocks: [] },
    'checkout_form': { type: 'checkout_form', style: { backgroundColor: '#ffffff', textColor: '#1f2937', paddingY: 'md', textAlign: 'center' }, content: { headline: 'أكمل طلبك', buttonText: 'دفع', price: 99, currency: 'USD' }, blocks: [] }
};
const MOCK_BLOCK_TEMPLATES: Record<string, Partial<FunnelBlock>> = {
    'text': { type: 'text', content: { text: 'نص إضافي يمكنك تحريره.', align: 'center' }, style: {} },
    'paragraph': { type: 'paragraph', content: { text: 'اكتب فقرة كاملة تشرح مميزات المنتج أو الخدمة.', align: 'right' }, style: { fontSize: '16px', lineHeight: '1.6' } },
    'headline': { type: 'headline', content: { text: 'عنوان رئيسي جذاب', align: 'center' }, style: { fontSize: '32px', fontWeight: 'bold' } },
    'button': { type: 'button', content: { text: 'اضغط هنا', url: '#', action: 'url', align: 'center', width: 'auto' }, style: { backgroundColor: '#7c3aed', color: '#fff', paddingY: '12px', paddingX: '32px', borderRadius: '8px' } },
    'image': { type: 'image', content: { url: 'https://placehold.co/600x400', align: 'center', width: '100%' }, style: { borderRadius: '8px' } },
    'video': { type: 'video', content: { videoUrl: '', videoType: 'auto', align: 'center' }, style: { width: '100%', borderRadius: '12px' } },
    'input': { type: 'input', content: { placeholder: 'أدخل نصاً...', label: 'عنوان الحقل', inputType: 'text', required: true, align: 'right' }, style: { width: '100%', paddingY: '10px' } },
    'textarea': { type: 'input', content: { placeholder: 'اكتب رسالتك...', label: 'الرسالة', inputType: 'textarea', required: true }, style: { width: '100%' } },
    'select': { type: 'input', content: { placeholder: 'اختر خياراً...', label: 'القائمة', inputType: 'select', options: ['خيار 1', 'خيار 2', 'خيار 3'] }, style: { width: '100%' } },
    'checkbox': { type: 'input', content: { label: 'أوافق على الشروط والأحكام', inputType: 'checkbox' }, style: {} },
    'divider': { type: 'divider', content: { width: '100%', align: 'center' }, style: { borderTop: '2px solid #e5e7eb', margin: '20px 0' } },
    'spacer': { type: 'spacer', content: { text: '' }, style: { height: '32px' } },
    'icon': { type: 'icon', content: { icon: 'CheckCircle', align: 'center' }, style: { color: '#7c3aed', fontSize: '48px' } },
};

// HELPER: updateColumnRecursive
const updateColumnRecursive = (rows: FunnelRow[], targetColId: string, updateFn: (col: any) => any): FunnelRow[] => {
    return rows.map(row => ({
        ...row,
        columns: row.columns.map(col => {
            if (col.id === targetColId) return updateFn(col);
            const updatedBlocks = col.blocks?.map(block => {
                if (block.type === 'nested_group' && block.rows) {
                    return { ...block, rows: updateColumnRecursive(block.rows, targetColId, updateFn) };
                }
                return block;
            });
            return { ...col, blocks: updatedBlocks };
        })
    }));
};
const updateRowRecursive = (rows: FunnelRow[], targetRowId: string, updateFn: (row: any) => any): FunnelRow[] => {
    return rows.map(row => {
        if (row.id === targetRowId) return updateFn(row);
        const updatedColumns = row.columns.map(col => ({
            ...col,
            blocks: col.blocks?.map(block => {
                if (block.type === 'nested_group' && block.rows) {
                    return { ...block, rows: updateRowRecursive(block.rows, targetRowId, updateFn) };
                }
                return block;
            })
        }));
        return { ...row, columns: updatedColumns };
    });
};


interface FunnelEditorProps {
    funnel: FunnelData | null;
    onSave: (funnel: FunnelData) => void;
    onBack: () => void;
    onPublish: () => void;
}

const FunnelEditorContent: React.FC<FunnelEditorProps> = ({ onBack, onPublish }) => {
    const { state, actions } = useEditor();
    const { funnel, activePageId, selectedElementId, selectedElementType, viewDevice, isPreviewMode } = state;

    // Local UI State
    const [hoveringElement, setHoveringElement] = useState<{ id: string, type: string } | null>(null);
    const [activeSidebarTab, setActiveSidebarTab] = useState<'elements' | 'blocks'>('elements');
    const [isLibraryExpanded, setIsLibraryExpanded] = useState(true);
    const [isFormsExpanded, setIsFormsExpanded] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Initial Mock
    useEffect(() => {
        if (!funnel) {
            const mock: FunnelData = {
                id: '123', name: 'قمع تجريبي', brandColor: '#7c3aed', template: 'business',
                productName: 'منتج رائع', productDescription: '', price: 100, createdAt: new Date().toISOString(),
                pages: [
                    { id: 'p1', type: 'landing', name: 'العرض الرئيسي', sections: [{ ...MOCK_SECTION_TEMPLATES['hero'], id: 's1', blocks: [] } as FunnelSection] }
                ]
            };
            actions.setFunnel(mock);
            actions.setActivePageId('p1');
        }
    }, [funnel, actions]);

    const activePage = funnel?.pages?.find(p => p.id === activePageId) || funnel?.pages?.[0];


    const handleDrop = (e: React.DragEvent, targetSectionId?: string, targetRowId?: string, targetColumnId?: string) => {
        e.preventDefault();
        e.stopPropagation();

        const type = e.dataTransfer.getData('dragType');
        if (!funnel || !activePage) return;

        const newId = generateId();
        let updatedPages = [...funnel.pages];
        const isSavedItem = type === 'saved_item';
        const itemData = isSavedItem ? JSON.parse(e.dataTransfer.getData('savedItemData')) : null;

        // Note: Using actions.setFunnel to update state. 
        // We replicate existing logic but call setFunnel at end.

        // 1. Drop Section
        if ((MOCK_SECTION_TEMPLATES[type] || (isSavedItem && itemData.type === 'section')) && !targetSectionId) {
            const newSection = isSavedItem ? { ...itemData.data, id: newId } : { ...MOCK_SECTION_TEMPLATES[type], id: newId, rows: [] };
            if (!newSection.rows) newSection.rows = [];

            updatedPages = updatedPages.map(p => {
                if (p.id === activePageId) return { ...p, sections: [...p.sections, newSection] };
                return p;
            });
            actions.setFunnel({ ...funnel, pages: updatedPages });
            actions.selectElement(newId, 'section');
            return;
        }

        // 1.5 Multi-Column / Rows
        if (['row', '2_columns', '3_columns', '4_columns'].includes(type) || targetColumnId || targetRowId || targetSectionId) {
            // Logic for rows/cols is complex. To save space and ensure correctness, 
            // checks for row/col drops or block drops.

            // Simplification: Check if it's a Block Type
            if (MOCK_BLOCK_TEMPLATES[type] || (isSavedItem && itemData.type === 'block')) {
                const newBlock: FunnelBlock = isSavedItem ? { ...itemData.data, id: newId } : { ...MOCK_BLOCK_TEMPLATES[type], id: newId };

                updatedPages = updatedPages.map(p => {
                    if (p.id !== activePageId) return p;
                    return {
                        ...p,
                        sections: p.sections.map(s => {
                            if (targetColumnId) {
                                return { ...s, rows: updateColumnRecursive(s.rows || [], targetColumnId, (col) => ({ ...col, blocks: [...col.blocks, newBlock] })) };
                            }
                            if (targetRowId) {
                                return { ...s, rows: updateRowRecursive(s.rows || [], targetRowId, (row) => ({ ...row, columns: [...row.columns, { id: generateId(), blocks: [newBlock] }] })) };
                            }
                            if (s.id === targetSectionId) {
                                const newCol = { id: generateId(), blocks: [newBlock], style: {} };
                                const newRow: FunnelRow = { id: generateId(), type: 'row', columns: [newCol], style: {} };
                                return { ...s, rows: [...(s.rows || []), newRow] };
                            }
                            return s;
                        })
                    };
                });
                actions.setFunnel({ ...funnel, pages: updatedPages });
                actions.selectElement(newId, 'block');
                return;
            }

            // Row/Cols Logic
            if (['row', '2_columns', '3_columns', '4_columns'].includes(type)) {
                let colCount = 1;
                if (type === '2_columns') colCount = 2;
                if (type === '3_columns') colCount = 3;
                if (type === '4_columns') colCount = 4;
                const newCols = Array.from({ length: colCount }).map(() => ({ id: generateId(), blocks: [], style: {} }));
                const newRow: FunnelRow = { id: generateId(), type: 'row', columns: newCols, style: { columnGap: '20px' } };

                if (targetSectionId) {
                    updatedPages = updatedPages.map(p => {
                        if (p.id !== activePageId) return p;
                        return { ...p, sections: p.sections.map(s => s.id === targetSectionId ? { ...s, rows: [...(s.rows || []), newRow] } : s) };
                    });
                    actions.setFunnel({ ...funnel, pages: updatedPages });
                    return;
                }

                // Generic (New Section)
                const newSection = { ...MOCK_SECTION_TEMPLATES['generic'], id: newId, rows: [newRow] } as FunnelSection;
                updatedPages = updatedPages.map(p => p.id === activePageId ? { ...p, sections: [...p.sections, newSection] } : p);
                actions.setFunnel({ ...funnel, pages: updatedPages });
                actions.selectElement(newId, 'section'); // Select section wrapping the row
            }
        }
    };

    const renderSidebar = () => (
        <div className="w-[300px] bg-white border-r border-gray-200 flex flex-col h-full shrink-0 z-20">
            <div className="flex border-b border-gray-200 bg-gray-50">
                <button onClick={() => setActiveSidebarTab('elements')} className={`flex-1 py-3 text-sm font-bold ${activeSidebarTab === 'elements' ? 'text-violet-600 border-b-2 border-violet-600' : 'text-gray-500'}`}>العناصر</button>
                <button onClick={() => setActiveSidebarTab('blocks')} className={`flex-1 py-3 text-sm font-bold ${activeSidebarTab === 'blocks' ? 'text-violet-600 border-b-2 border-violet-600' : 'text-gray-500'}`}>البلوكات</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {activeSidebarTab === 'blocks' ? (
                    <div className="space-y-4">
                        <div className="border border-gray-200 rounded">
                            <button onClick={() => setIsLibraryExpanded(!isLibraryExpanded)} className="w-full flex items-center p-3 bg-gray-50"><Book size={16} className="text-violet-600" /><span className="flex-1 text-right mx-2 text-sm">مكتبتي</span></button>
                            {isLibraryExpanded && <SavedBlocksLibrary onDragStart={(e, item) => { e.dataTransfer.setData('dragType', 'saved_item'); e.dataTransfer.setData('savedItemData', JSON.stringify(item)); }} />}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {Object.entries(BLOCK_SCHEMAS).map(([category, items]) => (
                            <div key={category}>
                                <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 flex gap-2"><Zap size={14} /> {category}</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {items.map((item) => (
                                        <div key={item.type} draggable onDragStart={(e) => e.dataTransfer.setData('dragType', item.type)} className="flex flex-col items-center justify-center p-3 bg-gray-50 hover:bg-violet-50 border border-transparent hover:border-violet-500 rounded cursor-move group">
                                            <div className="mb-2 text-gray-400 group-hover:text-violet-600">{item.icon}</div>
                                            <span className="text-xs">{item.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="flex flex-col h-screen bg-white text-right font-sans" dir="rtl">
            {/* Header */}
            <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white z-30">
                <div className="flex items-center gap-4">
                    <button onClick={onBack}><ArrowRightIcon size={20} className="text-gray-500" /></button>
                    <div className="flex gap-2">
                        {['desktop', 'tablet', 'mobile'].map(d => (
                            <button key={d} onClick={() => actions.setViewDevice(d as any)} className={`p-2 rounded ${viewDevice === d ? 'bg-violet-100 text-violet-600' : 'text-gray-400'}`}>
                                {d === 'desktop' ? <Monitor size={18} /> : d === 'tablet' ? <Tablet size={18} /> : <Smartphone size={18} />}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => actions.saveFunnel()} className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-violet-600 rounded-lg hover:bg-violet-700">
                        <Save size={16} /> <span>حفظ</span>
                    </button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {renderSidebar()}

                <div className="flex-1 bg-gray-100 relative overflow-hidden flex flex-col">
                    <div className="flex-1 overflow-y-auto px-8 py-8 custom-scrollbar" onClick={() => actions.selectElement(null)}>
                        {activePage && (
                            <div className={`mx-auto transition-all duration-300 min-h-[800px] bg-white shadow-lg ${viewDevice === 'mobile' ? 'w-[375px]' : viewDevice === 'tablet' ? 'w-[768px]' : 'w-full'}`}>
                                {activePage.sections.map(section => (
                                    <div
                                        key={section.id}
                                        onClick={(e) => { e.stopPropagation(); actions.selectElement(section.id, 'section'); }}
                                        className={`relative border-2 ${selectedElementId === section.id ? 'border-violet-500' : 'border-transparent hover:border-violet-300'}`}
                                        style={{ backgroundColor: section.style?.backgroundColor, padding: section.style?.paddingY || '40px' }}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => handleDrop(e, section.id)}
                                    >
                                        {/* Rows */}
                                        <RowRenderer
                                            rows={section.rows || []}
                                            sectionId={section.id}
                                            selectedRowId={selectedElementType === 'row' ? selectedElementId : null}
                                            selectedColumnId={selectedElementType === 'column' ? selectedElementId : null}
                                            selectedBlockId={selectedElementType === 'block' ? selectedElementId : null}
                                            onSelectRow={(e, id) => actions.selectElement(id, 'row')}
                                            onSelectColumn={(e, id) => actions.selectElement(id, 'column')}
                                            onSelectBlock={(e, id) => actions.selectElement(id, 'block')}
                                            onDeleteBlock={(e) => { e.stopPropagation(); actions.deleteElement(selectedElementId || ''); }}
                                            onDrop={(e, sid, rid, cid) => handleDrop(e, sid || section.id, rid, cid)}
                                            onHover={setHoveringElement}
                                            isPreviewMode={isPreviewMode}
                                            now={Date.now()}
                                        />

                                        {/* Direct Blocks */}
                                        <div className="container mx-auto px-4">
                                            {section.blocks?.map(block => (
                                                <BlockRenderer
                                                    key={block.id}
                                                    block={block}
                                                    isSelected={selectedElementId === block.id}
                                                    onSelect={(e) => actions.selectElement(block.id, 'block')}
                                                    onDelete={(e) => actions.deleteElement(block.id)}
                                                    now={Date.now()}
                                                    isPreviewMode={isPreviewMode}

                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}

                                {/* Empty State */}
                                {(!activePage.sections || activePage.sections.length === 0) && (
                                    <div className="h-[400px] border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 m-8" onDragOver={e => e.preventDefault()} onDrop={(e) => handleDrop(e)}>
                                        <Plus size={48} className="opacity-50" />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Sidebar - Using the NEW SettingsPanel with Context */}
                <SettingsPanel />
            </div>
        </div>
    );
};

// Wrapper Export
export const FunnelEditor: React.FC<FunnelEditorProps> = (props) => (
    <EditorProvider initialFunnel={props.funnel} onSave={props.onSave}>
        <FunnelEditorContent {...props} />
    </EditorProvider>
);
