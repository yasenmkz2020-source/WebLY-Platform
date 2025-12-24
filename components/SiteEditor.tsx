import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
    Eye, Save, ArrowRight as ArrowRightIcon, ArrowLeft, Undo, Redo,
    Monitor, Smartphone, Tablet, X, Move, Trash2, Plus,
    Image as ImageIcon, Type, Link as LinkIcon, Box,
    CreditCard, LayoutGrid, Layout, CheckCircle, Clock, ShoppingCart,
    Zap, Grid, Columns, Settings, Paintbrush, Sparkles, Video, Volume2, Minus, FormInput, PenTool, History, Play, TrendingUp, FileText,
    List, ToggleLeft, Timer, Percent, MapPin, Code, Youtube, MessageSquare, Quote, ShieldCheck, ShoppingBag, MousePointerClick, ChevronDown, Award, Book, Mail, Globe, Palette, Layers, ChevronRight, MoreVertical, Loader2, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FunnelData, FunnelPage, FunnelSection, FunnelBlock, SavedBlock, FunnelRow, FunnelColumn, FunnelStyle } from '../types';
import { FunnelAnalytics } from './FunnelAnalytics';
import { SavedBlocksLibrary, saveToLibrary } from './SavedBlocksLibrary';
import { FunnelHistoryPanel, saveHistorySnapshot } from './FunnelHistoryPanel';
import { BlockRenderer } from './BlockRenderer';
import { ColorPicker } from './ColorPicker';
import { FloatingElementToolbar } from './FloatingElementToolbar';
import { RowRenderer } from './RowRenderer';
import { ErrorBoundary } from './ErrorBoundary';
import { toast } from 'sonner';

// ------------------------------------------------------------------
// UTILS
// ------------------------------------------------------------------
const DebouncedInput = ({ value, onChange, ...props }: any) => {
    const [localValue, setLocalValue] = useState(value);

    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    useEffect(() => {
        const handler = setTimeout(() => {
            if (localValue !== value) {
                onChange(localValue);
            }
        }, 500);
        return () => clearTimeout(handler);
    }, [localValue, onChange, value]);

    return <input {...props} value={localValue} onChange={e => setLocalValue(e.target.value)} />;
};

const generateId = () => Math.random().toString(36).substr(2, 9);

// Factory for creating new elements
const createElement = (type: string): any => {
    const baseStyle = { padding: '10px' };

    switch (type) {
        case 'section':
            return {
                id: generateId(),
                type: 'section', // 'section' or specific type like 'hero'
                style: { paddingY: 'lg', backgroundColor: '#ffffff' },
                rows: [],
                content: {}
            };
        case 'row':
            return {
                id: generateId(),
                type: 'row',
                style: { margin: '0 auto', width: '100%', maxWidth: '1200px' },
                columns: [
                    { id: generateId(), blocks: [], style: { padding: '10px' } } // Default 1 column
                ]
            };
        case 'text':
            return { id: generateId(), type: 'text', content: { text: 'نص جديد', align: 'center' }, style: { ...baseStyle } };
        case 'paragraph':
            return { id: generateId(), type: 'paragraph', content: { text: 'هذا نص فقرة تجريبي يمكن تعديله.', align: 'center' }, style: { ...baseStyle } };
        case 'headline':
            return { id: generateId(), type: 'headline', content: { text: 'عنوان رئيسي', align: 'center' }, style: { ...baseStyle, fontSize: '2rem', fontWeight: 'bold' } };
        case 'button':
            return { id: generateId(), type: 'button', content: { text: 'اضغط هنا', align: 'center', width: 'auto' }, style: { ...baseStyle, backgroundColor: '#7c3aed', color: '#fff', padding: '10px 20px', borderRadius: '5px' } };
        case 'image':
            return { id: generateId(), type: 'image', content: { url: 'https://placehold.co/600x400', align: 'center' }, style: { ...baseStyle, width: '100%' } };
        default:
            // Fallback for generic blocks
            return { id: generateId(), type, content: { text: 'New Element' }, style: { ...baseStyle } };
    }
};

// ------------------------------------------------------------------
// DRAGGABLE HELPERS
// ------------------------------------------------------------------
const DraggableItem = ({ type, label, icon, isSection }: { type: string, label: string, icon: any, isSection?: boolean }) => {
    return (
        <div
            draggable
            onDragStart={(e) => {
                e.dataTransfer.setData('dragType', type);
                e.dataTransfer.effectAllowed = 'copy';
            }}
            className={`flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-violet-50 dark:hover:bg-gray-700/50 cursor-grab group transition-colors ${isSection ? 'bg-gray-50 dark:bg-gray-900' : 'bg-white dark:bg-gray-800'}`}
        >
            <div className="text-gray-400 group-hover:text-violet-600">{icon}</div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        </div>
    );
};

// ------------------------------------------------------------------
// SITE EDITOR TYPES
// ------------------------------------------------------------------
export interface SiteData extends Omit<FunnelData, 'pages'> {
    pages: FunnelPage[];
    header: FunnelSection;
    footer: FunnelSection;
    globalStyles: FunnelStyle;
}

interface SiteEditorProps {
    site: SiteData;
    onSave: (site: SiteData) => void;
    onBack: () => void;
    onPublish: () => void;
}

// ------------------------------------------------------------------
// COMPONENT
// ------------------------------------------------------------------
export const SiteEditor: React.FC<SiteEditorProps> = ({ site: initialSite, onSave, onBack, onPublish }) => {
    // --- STATE ---
    const [site, setSite] = useState<SiteData>(initialSite);
    const [activePageId, setActivePageId] = useState<string>(site.pages[0]?.id);
    const [viewDevice, setViewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
    const [activeLeftTab, setActiveLeftTab] = useState<'pages' | 'elements' | 'popups' | 'settings'>('elements');
    const [isPreviewMode, setIsPreviewMode] = useState(false);

    // Actions State
    const [isSaving, setIsSaving] = useState(false);
    const [isPublished, setIsPublished] = useState(false);

    // Selection State
    const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
    const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
    const [selectedColumnId, setSelectedColumnId] = useState<string | null>(null);
    const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
    const [isGlobalSelection, setIsGlobalSelection] = useState<'header' | 'footer' | null>(null);

    // Hover State
    const [hoveringElement, setHoveringElement] = useState<any>(null);
    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Computed
    const activePage = site.pages.find(p => p.id === activePageId) || site.pages[0];

    // --- METHODS ---

    // 1. Handle Drop logic
    const handleDrop = (e: React.DragEvent, targetSectionId?: string, targetRowId?: string, targetColumnId?: string) => {
        e.preventDefault();
        e.stopPropagation();
        const type = e.dataTransfer.getData('dragType');
        if (!type) return;

        console.log(`Dropping ${type} -> Section: ${targetSectionId}, Row: ${targetRowId}, Col: ${targetColumnId}`);

        const newElement = createElement(type);
        const newSite = { ...site };

        // Helper to find context
        let currentSections: FunnelSection[] = [];

        if (isGlobalSelection === 'header') {
            currentSections = [newSite.header];
        } else if (isGlobalSelection === 'footer') {
            currentSections = [newSite.footer];
        } else {
            // Active Page
            const pIndex = newSite.pages.findIndex(p => p.id === activePageId);
            if (pIndex === -1) return;
            currentSections = newSite.pages[pIndex].sections;
        }

        // --- SCENARIO A: Drop Block into Column ---
        if (targetColumnId && targetRowId && targetSectionId) {
            let dropped = false;

            const visitRow = (row: FunnelRow) => {
                if (row.id === targetRowId) {
                    const col = row.columns.find(c => c.id === targetColumnId);
                    if (col) {
                        if (!col.blocks) col.blocks = [];
                        col.blocks.push(newElement);
                        dropped = true;
                    }
                }
            };

            const visitSection = (sec: FunnelSection) => {
                if (sec.id === targetSectionId && sec.rows) {
                    sec.rows.forEach(visitRow);
                }
            };

            if (isGlobalSelection === 'header') visitSection(newSite.header);
            else if (isGlobalSelection === 'footer') visitSection(newSite.footer);
            else currentSections.forEach(visitSection);

            if (dropped) {
                toast.success('تمت إضافة العنصر');
                setSite(newSite);
                return;
            }
        }

        // --- SCENARIO B: Drop Row into Section ---
        if (targetSectionId && !targetRowId && type === 'row') {
            let dropped = false;
            const visitSection = (sec: FunnelSection) => {
                if (sec.id === targetSectionId) {
                    if (!sec.rows) sec.rows = [];
                    sec.rows.push(newElement);
                    dropped = true;
                }
            };

            if (isGlobalSelection === 'header' && newSite.header.id === targetSectionId) visitSection(newSite.header);
            else if (isGlobalSelection === 'footer' && newSite.footer.id === targetSectionId) visitSection(newSite.footer);
            else currentSections.forEach(visitSection);

            if (dropped) {
                toast.success('تمت إضافة الصف');
                setSite(newSite);
                return;
            }
        }

        // --- SCENARIO C: Drop New Section on Canvas (Main Page Only) ---
        if (!targetSectionId && (type === 'section' || type === 'row')) {

            // If dropping a 'row' on canvas root, wrap it in a section first
            let sectionToAdd = newElement;
            if (type === 'row') {
                const wrapper = createElement('section');
                wrapper.rows.push(newElement);
                sectionToAdd = wrapper;
            }

            // Add to Active Page
            const pIndex = newSite.pages.findIndex(p => p.id === activePageId);
            if (pIndex !== -1) {
                newSite.pages[pIndex].sections.push(sectionToAdd);
                setSite(newSite);
                toast.success('تمت إضافة قسم جديد');
            }
            return;
        }

        toast.error('يجب إضافة قسم أولاً (Section) قبل إضافة العناصر، أو الإفلات داخل قسم موجود.');
    };

    // 2. Actions
    const handleSaveAction = async () => {
        setIsSaving(true);
        // Simulate API
        setTimeout(() => {
            onSave(site);
            setIsSaving(false);
            toast.success('تم حفظ التغييرات بنجاح');
        }, 1000);
    };

    const handlePreviewAction = () => {
        const previewWindow = window.open('', '_blank');
        if (previewWindow) {
            previewWindow.document.write(`
                <html dir="rtl">
                    <head><title>معاينة الموقع</title><style>body { font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; background: #f0f0f0; }</style></head>
                    <body>
                        <div style="text-align: center;">
                            <h1>وضع المعاينة (تجريبي)</h1>
                            <p>يتم عرض الصفحة: <strong>${activePage.name}</strong></p>
                            <p style="color: #666;">سيتم عرض المحتوى الحقيقي هنا قريباً.</p>
                        </div>
                    </body>
                </html>
            `);
            toast.info('تم فتح المعاينة في تبويب جديد');
        }
    };

    const handlePublishAction = () => {
        setIsPublished(true);
        onPublish();
        toast.success('تم نشر الموقع بنجاح! 🚀');
    };

    // 3. Page Management
    const addNewPage = () => {
        const newPage: FunnelPage = {
            id: generateId(),
            type: 'landing',
            name: `صفحة ${site.pages.length + 1}`,
            sections: []
        };
        setSite(prev => ({ ...prev, pages: [...prev.pages, newPage] }));
        setActivePageId(newPage.id);
        toast.success('تم إنشاء صفحة جديدة');
    };

    const deletePage = (pageId: string) => {
        // Guard: Cannot delete the only page
        if (site.pages.length <= 1) {
            toast.error('لا يمكن حذف الصفحة الوحيدة في الموقع');
            return;
        }

        // Assume first page is Home and protected
        const pageIndex = site.pages.findIndex(p => p.id === pageId);
        if (pageIndex === 0) {
            toast.error('لا يمكن حذف الصفحة الرئيسية');
            return;
        }

        if (!confirm('هل أنت متأكد من حذف هذه الصفحة؟')) return;

        const newPages = site.pages.filter(p => p.id !== pageId);
        setSite(prev => ({ ...prev, pages: newPages }));

        // If we deleted the active page, switch to home
        if (activePageId === pageId) {
            setActivePageId(newPages[0].id);
        }
        toast.success('تم حذف الصفحة');
    };

    const switchPage = (id: string) => {
        setActivePageId(id);
        setSelectedSectionId(null);
        setSelectedBlockId(null);
        setIsGlobalSelection(null);
    };


    // --- RENDERERS ---

    const renderHeaderFooter = (section: FunnelSection, type: 'header' | 'footer') => {
        const isSelected = isGlobalSelection === type;

        return (
            <div
                className={`relative group w-full transition-all border-b border-gray-100/50
                    ${isSelected ? 'outline-2 outline-orange-500 z-10' : 'hover:outline-2 hover:outline-orange-200'}
                `}
                onClick={(e) => {
                    e.stopPropagation();
                    setIsGlobalSelection(type);
                    setSelectedSectionId(section.id);
                }}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onDrop={(e) => handleDrop(e, section.id)} // Allow dropping rows directly if valid
            >
                {/* Global Label */}
                <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-full bg-orange-500 text-white text-[10px] px-3 py-1 rounded-t opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none font-bold shadow-sm">
                    قسم عام (Global {type === 'header' ? 'Header' : 'Footer'})
                </div>

                <div className="min-h-[100px] bg-white relative">
                    {/* Placeholder Content if empty */}
                    {(!section.rows || section.rows.length === 0) ? (
                        <div className="flex items-center justify-center h-[100px] border-2 border-dashed border-gray-200 rounded-lg text-gray-400 text-sm m-4">
                            {type === 'header' ? 'Header Area (Drop Row Here)' : 'Footer Area (Drop Row Here)'}
                        </div>
                    ) : (
                        <RowRenderer
                            rows={section.rows}
                            sectionId={section.id}
                            selectedRowId={selectedRowId}
                            selectedColumnId={selectedColumnId}
                            selectedBlockId={selectedBlockId}
                            isPreviewMode={isPreviewMode}
                            now={Date.now()}
                            onHover={setHoveringElement}
                            onSelectRow={(e, rId) => setSelectedRowId(rId)}
                            onSelectColumn={(e, cId) => setSelectedColumnId(cId)}
                            onSelectBlock={(e, bId) => setSelectedBlockId(bId)}
                            onDeleteBlock={() => { }}
                            onDrop={handleDrop}
                        />
                    )}
                </div>
            </div>
        );
    };

    const renderRightSidebar = () => {
        // Contextual: Show Properties if an element is selected
        if (selectedBlockId || selectedSectionId || selectedRowId) {
            return (
                <div className="w-[300px] bg-white border-r border-gray-200 flex flex-col h-full dark:bg-gray-800 dark:border-gray-700 overflow-hidden shrink-0 z-20 shadow-xl">
                    <div className="flex items-center gap-2 p-4 border-b border-gray-100 bg-slate-50">
                        <button
                            onClick={() => {
                                setSelectedBlockId(null);
                                setSelectedRowId(null);
                                setSelectedSectionId(null);
                            }}
                            className="p-1 hover:bg-slate-200 rounded text-slate-500"
                        >
                            <ArrowLeft size={18} />
                        </button>
                        <span className="font-bold text-slate-700 text-sm">خصائص العنصر</span>
                    </div>
                    <div className="p-4 flex-1 overflow-y-auto">
                        <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm mb-4">
                            <h4 className="font-bold mb-1">الإعدادات (Live Mock)</h4>
                            <p>هنا تظهر إعدادات العنصر المحدد.</p>
                            <div className="mt-2 text-xs font-mono bg-blue-100/50 p-2 rounded">
                                ID: {selectedBlockId || selectedRowId || selectedSectionId}
                            </div>
                        </div>
                        {/* Mock Controls */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">الهوامش (Padding)</label>
                                <input type="range" className="w-full accent-violet-600" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">اللون الخلفي</label>
                                <div className="flex gap-2">
                                    <div className="w-6 h-6 rounded-full bg-red-500 ring-2 ring-offset-1 ring-transparent hover:ring-slate-300 cursor-pointer"></div>
                                    <div className="w-6 h-6 rounded-full bg-blue-500 ring-2 ring-offset-1 ring-transparent hover:ring-slate-300 cursor-pointer"></div>
                                    <div className="w-6 h-6 rounded-full bg-green-500 ring-2 ring-offset-1 ring-transparent hover:ring-slate-300 cursor-pointer"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )
        }

        return (
            <div className="w-[300px] bg-white border-r border-gray-200 flex flex-col h-full dark:bg-gray-800 dark:border-gray-700 overflow-hidden shrink-0 z-20">
                {/* Tabs */}
                <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 sticky top-0 z-10">
                    <button onClick={() => setActiveLeftTab('elements')} className={`flex-1 py-3 flex flex-col items-center gap-1 border-b-2 transition-colors ${activeLeftTab === 'elements' ? 'border-violet-600 text-violet-600 bg-white' : 'border-transparent text-gray-500 hover:bg-gray-100'}`}>
                        <Box size={18} />
                        <span className="text-[10px] font-bold">العناصر</span>
                    </button>
                    <button onClick={() => setActiveLeftTab('pages')} className={`flex-1 py-3 flex flex-col items-center gap-1 border-b-2 transition-colors ${activeLeftTab === 'pages' ? 'border-violet-600 text-violet-600 bg-white' : 'border-transparent text-gray-500 hover:bg-gray-100'}`}>
                        <FileText size={18} />
                        <span className="text-[10px] font-bold">الصفحات</span>
                    </button>
                    <button onClick={() => setActiveLeftTab('popups')} className={`flex-1 py-3 flex flex-col items-center gap-1 border-b-2 transition-colors ${activeLeftTab === 'popups' ? 'border-violet-600 text-violet-600 bg-white' : 'border-transparent text-gray-500 hover:bg-gray-100'}`}>
                        <MessageSquare size={18} />
                        <span className="text-[10px] font-bold">النوافذ</span>
                    </button>
                    <button onClick={() => setActiveLeftTab('settings')} className={`flex-1 py-3 flex flex-col items-center gap-1 border-b-2 transition-colors ${activeLeftTab === 'settings' ? 'border-violet-600 text-violet-600 bg-white' : 'border-transparent text-gray-500 hover:bg-gray-100'}`}>
                        <Settings size={18} />
                        <span className="text-[10px] font-bold">الإعدادات</span>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">

                    {/* 1. ELEMENTS TAB (The Core) */}
                    {activeLeftTab === 'elements' && (
                        <div className="space-y-6">
                            {/* Layout Group */}
                            <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 px-1">التخطيط (Layout)</h4>
                                <div className="grid grid-cols-2 gap-2">
                                    <DraggableItem type="section" label="قسم" icon={<Layout size={18} />} isSection />
                                    <DraggableItem type="row" label="صف" icon={<Columns size={18} />} isSection />
                                </div>
                            </div>

                            {/* Text Group */}
                            <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 px-1">النصوص</h4>
                                <div className="grid grid-cols-2 gap-2">
                                    <DraggableItem type="text" label="نص" icon={<Type size={18} />} />
                                    <DraggableItem type="headline" label="عنوان" icon={<Type size={22} />} />
                                    <DraggableItem type="paragraph" label="فقرة" icon={<FileText size={18} />} />
                                    <DraggableItem type="list" label="قائمة" icon={<List size={18} />} />
                                </div>
                            </div>

                            {/* Media Group */}
                            <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 px-1">الوسائط</h4>
                                <div className="grid grid-cols-2 gap-2">
                                    <DraggableItem type="image" label="صورة" icon={<ImageIcon size={18} />} />
                                    <DraggableItem type="video" label="فيديو" icon={<Video size={18} />} />
                                    <DraggableItem type="audio" label="صوت" icon={<Volume2 size={18} />} />
                                </div>
                            </div>

                            {/* Forms & Actions */}
                            <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 px-1">التفاعل</h4>
                                <div className="grid grid-cols-2 gap-2">
                                    <DraggableItem type="button" label="زر" icon={<MousePointerClick size={18} />} />
                                    <DraggableItem type="form" label="نموذج" icon={<FormInput size={18} />} />
                                    <DraggableItem type="input" label="حقل إدخال" icon={<PenTool size={18} />} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 2. PAGES TAB */}
                    {activeLeftTab === 'pages' && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between mb-2 px-1">
                                <h3 className="text-xs font-bold text-slate-500 uppercase">هيكل الموقع</h3>
                                <button onClick={addNewPage} className="p-1.5 hover:bg-violet-100 text-violet-600 rounded-lg transition-colors" title="إضافة صفحة">
                                    <Plus size={16} />
                                </button>
                            </div>
                            <div className="space-y-1">
                                {site.pages.map((page, idx) => (
                                    <div
                                        key={page.id}
                                        className={`flex items-center gap-2 p-3 rounded-xl cursor-pointer group transition-all border ${activePageId === page.id ? 'bg-white border-violet-200 shadow-sm' : 'border-transparent hover:bg-white hover:border-slate-200'}`}
                                    >
                                        <div className="flex-1 flex items-center gap-3" onClick={() => switchPage(page.id)}>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activePageId === page.id ? 'bg-violet-100 text-violet-600' : 'bg-slate-100 text-slate-400'}`}>
                                                <FileText size={14} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className={`text-sm font-bold ${activePageId === page.id ? 'text-violet-700' : 'text-slate-700'}`}>{page.name}</span>
                                                {idx === 0 && <span className="text-[10px] text-slate-400">الصفحة الرئيسية</span>}
                                            </div>
                                        </div>
                                        {idx !== 0 && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); deletePage(page.id); }}
                                                className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                title="حذف"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 3. POPUPS TAB (Future) */}
                    {activeLeftTab === 'popups' && (
                        <div className="text-center py-12 px-4">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                                <MessageSquare size={32} />
                            </div>
                            <h3 className="font-bold text-slate-700 mb-2">النوافذ المنبثقة</h3>
                            <p className="text-xs text-slate-500 leading-relaxed mb-6">
                                قم بإنشاء نوافذ منبثقة (Popups) لعرض العروض الخاصة أو جمع البيانات.
                            </p>
                            <button className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold w-full opacity-50 cursor-not-allowed">
                                إنشاء نافذة جديدة (قريباً)
                            </button>
                        </div>
                    )}

                    {/* 4. SETTINGS TAB */}
                    {activeLeftTab === 'settings' && (
                        <div className="space-y-6">
                            <div className="bg-slate-100 p-3 rounded-lg border border-slate-200">
                                <h4 className="font-bold text-slate-700 text-sm mb-4">إعدادات عامة</h4>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 block mb-2">عنوان الموقع (SEO Title)</label>
                                        <input type="text" className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:border-violet-500" placeholder="My Awesome Site" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 block mb-2">الأيقونة (Favicon)</label>
                                        <div className="h-20 border-2 border-dashed border-slate-300 rounded flex items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-50">
                                            <ImageIcon size={20} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-100 p-3 rounded-lg border border-slate-200">
                                <h4 className="font-bold text-slate-700 text-sm mb-4">التصميم العام</h4>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 block mb-2">نوع الخط</label>
                                    <select className="w-full p-2 border border-slate-300 rounded text-sm bg-white outline-none">
                                        <option>Cairo (Arabic)</option>
                                        <option>Tajawal</option>
                                        <option>Inter (English)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        );
    };

    return (
        <div className="h-screen w-full flex flex-col bg-slate-50 overflow-hidden font-sans rtl" dir="rtl">
            {/* Mobile Rotate Overlay */}
            <div className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur flex flex-col items-center justify-center text-white p-8 text-center lg:hidden portrait:flex landscape:hidden">
                <Smartphone className="w-16 h-16 text-violet-500 animate-phone-rotate mb-6" />
                <h2 className="text-2xl font-bold mb-3">يرجى تدوير هاتفك</h2>
                <p className="text-slate-300 max-w-xs leading-relaxed">للحصول على أفضل تجربة تعديل، يرجى استخدام الوضع الأفقي.</p>
            </div>
            {/* 1. TOP NAVIGATION */}
            <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-50 shadow-sm relative">
                {/* Left Actions */}
                <div className="flex items-center gap-2">
                    <Link
                        href={`/dashboard/sites/${site.id || 'demo'}/domains`}
                        className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                        title="إعدادات الموقع"
                        target="_blank"
                    >
                        <Settings size={20} />
                    </Link>
                    <div className="h-6 w-px bg-slate-200 mx-1 hidden md:block"></div>

                    <button onClick={handleSaveAction} disabled={isSaving} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition font-bold text-sm shadow-md shadow-violet-200 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        {isSaving ? 'جاري الحفظ...' : 'حفظ'}
                    </button>
                    <button onClick={handlePreviewAction} className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-sm font-medium">
                        <Eye size={16} /> معاينة
                    </button>
                    <button onClick={handlePublishAction} disabled={isPublished} className={`flex items-center gap-2 px-4 py-2 rounded-lg transition font-bold text-sm shadow-md ${isPublished ? 'bg-green-100 text-green-700 cursor-default' : 'bg-green-600 text-white hover:bg-green-700 shadow-green-200'}`}>
                        {isPublished ? <Check size={16} /> : <Globe size={16} />}
                        {isPublished ? 'تم النشر' : 'نشر'}
                    </button>
                </div>

                {/* Center: Page Switcher */}
                <div className="absolute left-1/2 -translate-x-1/2">
                    <div className="relative group">
                        <button className="flex items-center gap-2 px-6 py-2 bg-gray-50 hover:bg-gray-100 rounded-full border border-gray-200 text-sm font-bold min-w-[200px] justify-center transition-all">
                            <Grid size={16} className="text-gray-400" />
                            {activePage.name}
                            <ChevronDown size={14} className="text-gray-400 group-hover:rotate-180 transition-transform" />
                        </button>
                        {/* Dropdown */}
                        <div className="absolute top-full mt-2 w-full bg-white border border-gray-100 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-1 z-50">
                            {site.pages.map(p => (
                                <button key={p.id} onClick={() => switchPage(p.id)} className={`w-full text-right px-4 py-2 text-sm rounded hover:bg-violet-50 hover:text-violet-700 ${activePageId === p.id ? 'font-bold text-violet-700' : 'text-gray-600'}`}>
                                    {p.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Back */}
                <div className="flex items-center gap-4">
                    {/* Device Toggles */}
                    <div className="flex bg-gray-100 rounded-lg p-1 gap-1 mr-4">
                        {['desktop', 'tablet', 'mobile'].map((d) => (
                            <button
                                key={d}
                                onClick={() => setViewDevice(d as any)}
                                className={`p-1.5 rounded-md transition-all ${viewDevice === d ? 'bg-violet-50 text-violet-600 shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200'}`}
                            >
                                {d === 'desktop' && <Monitor size={16} />}
                                {d === 'tablet' && <Tablet size={16} />}
                                {d === 'mobile' && <Smartphone size={16} />}
                            </button>
                        ))}
                    </div>
                    <button onClick={onBack} className="text-gray-400 hover:text-gray-800 transition-colors">
                        <div className="flex items-center gap-2 text-sm font-bold">
                            الي لوحة التحكم <ArrowRightIcon size={16} />
                        </div>
                    </button>
                </div>
            </div>

            {/* 2. MAIN WORKSPACE */}
            <div className="flex-1 flex overflow-hidden">

                {/* Right Sidebar (Management) */}
                {renderRightSidebar()}

                {/* Canvas Area */}
                <div className="flex-1 bg-gray-100 relative overflow-hidden flex flex-col items-center justify-center">

                    <div className={`
                         relative flex flex-col bg-white shadow-2xl overflow-y-auto transition-all duration-500 ease-in-out scrollbar-hide
                         ${viewDevice === 'desktop' ? 'w-full h-full rounded-none border-none' : ''}
                         ${viewDevice === 'tablet' ? 'w-[768px] h-[95%] border-[12px] border-gray-800 rounded-[2rem] my-4 ring-4 ring-gray-900/10' : ''}
                         ${viewDevice === 'mobile' ? 'w-[375px] h-[95%] border-[12px] border-gray-800 rounded-[3rem] my-4 ring-4 ring-gray-900/10' : ''}
                    `}>

                        {/* Device Notch/Camera Simulation */}
                        {(viewDevice === 'tablet' || viewDevice === 'mobile') && (
                            <div className="sticky top-0 left-0 right-0 h-0 flex justify-center z-50 pointer-events-none">
                                <div className="w-32 h-6 bg-gray-800 rounded-b-xl flex items-center justify-center gap-2">
                                    <div className="w-12 h-1 bg-gray-700 rounded-full"></div>
                                    <div className="w-1.5 h-1.5 bg-gray-900 rounded-full border border-gray-600/50"></div>
                                </div>
                            </div>
                        )}

                        {/* 1. Global Header */}
                        {renderHeaderFooter(site.header, 'header')}

                        {/* 2. Page Content */}
                        <div
                            className="flex-1 min-h-[400px] bg-slate-50/30 relative"
                            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                            onDrop={(e) => handleDrop(e)}
                        >
                            {activePage.sections.length === 0 ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-200 m-8 rounded-xl text-gray-400 pointer-events-none">
                                    <LayoutGrid size={48} className="mb-4 opacity-50" />
                                    <p className="font-bold">الصفحة فارغة</p>
                                    <p className="text-sm">اسحب العناصر من القائمة الجانبية هنا</p>
                                </div>
                            ) : (
                                activePage.sections.map(section => (
                                    <div
                                        key={section.id}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedSectionId(section.id);
                                            setIsGlobalSelection(null);
                                        }}
                                        className={`relative group ${selectedSectionId === section.id ? 'outline-2 outline-violet-500 z-10' : 'hover:outline-2 hover:outline-blue-200'}`}
                                    >
                                        <RowRenderer
                                            rows={section.rows || []}
                                            sectionId={section.id}
                                            selectedRowId={selectedRowId}
                                            selectedColumnId={selectedColumnId}
                                            selectedBlockId={selectedBlockId}
                                            isPreviewMode={isPreviewMode}
                                            now={Date.now()}
                                            onHover={setHoveringElement}
                                            onSelectRow={(e, rId) => setSelectedRowId(rId)}
                                            onSelectColumn={(e, cId) => setSelectedColumnId(cId)}
                                            onSelectBlock={(e, bId) => setSelectedBlockId(bId)}
                                            onDeleteBlock={() => { }}
                                            onDrop={handleDrop}
                                        />

                                        {/* Selected Label */}
                                        {selectedSectionId === section.id && (
                                            <div className="absolute top-0 right-0 bg-violet-600 text-white text-[10px] px-2 py-0.5 rounded-bl opacity-100 z-20 pointer-events-none">
                                                Section Selected
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>

                        {/* 3. Global Footer */}
                        {renderHeaderFooter(site.footer, 'footer')}

                    </div>
                    <div className="h-20"></div> {/* Bottom spacer */}
                </div>
            </div>

        </div>
    );
};
