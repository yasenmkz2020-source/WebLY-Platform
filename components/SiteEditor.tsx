
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import {
    Eye, Save, ArrowRight as ArrowRightIcon, ArrowLeft, Undo, Redo,
    Monitor, Smartphone, Tablet, X, Move, Trash2, Plus,
    Image as ImageIcon, Type, Link as LinkIcon, Box,
    CreditCard, LayoutGrid, Layout, CheckCircle, Clock, ShoppingCart,
    Zap, Grid, Columns, Settings, Paintbrush, Sparkles, Video, Volume2,
    Minus, FormInput, PenTool, History, Play, TrendingUp, FileText,
    List, ToggleLeft, Timer, Percent, MapPin, Code, Youtube, MessageSquare,
    Quote, ShieldCheck, ShoppingBag, MousePointerClick, ChevronDown, Award,
    Book, Mail, Globe, Palette, Layers, ChevronRight, MoreVertical, Loader2,
    Check, Search, ChevronUp, Copy, Maximize2, Ban, EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FunnelData, FunnelPage, FunnelSection, FunnelBlock, SavedBlock, FunnelRow, FunnelColumn, FunnelStyle } from './types';
import { BlockRenderer } from './BlockRenderer';
import { RowRenderer } from './RowRenderer';
import { PropertiesPanel } from './editor/PropertiesPanel';
import { toast } from 'sonner';

// ------------------------------------------------------------------
// UTILS
// ------------------------------------------------------------------
const generateId = () => Math.random().toString(36).substr(2, 9);

// Factory for creating new elements
const createElement = (type: string): any => {
    const baseStyle = { padding: '10px' };

    switch (type) {
        case 'section':
            return {
                id: generateId(),
                type: 'section',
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
            return { id: generateId(), type: 'image', content: { url: '', align: 'center' }, style: { ...baseStyle, width: '100%' } }; // Empty URL for placeholder
        case 'video':
            return { id: generateId(), type: 'video', content: { url: 'https://www.youtube.com/watch?v=ScMzIvxBSi4', align: 'center' }, style: { ...baseStyle, width: '100%' } };
        case 'form':
            return {
                id: generateId(),
                type: 'form',
                style: { ...baseStyle, padding: '20px' },
                rows: [], // Form acts as nested container
                content: {}
            };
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
            className={`
                flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-violet-300
                hover:shadow-md hover:shadow-violet-100 cursor-grab group transition-all bg-white select-none
                active:cursor-grabbing active:scale-95
            `}
        >
            <div className={`
                w-8 h-8 rounded-md flex items-center justify-center transition-colors
                ${isSection ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-500 group-hover:bg-violet-50 group-hover:text-violet-600'}
            `}>
                {icon}
            </div>
            <span className="text-sm font-medium text-slate-700 group-hover:text-violet-700">{label}</span>
        </div>
    );
};

const AccordionItem = ({ title, children, defaultOpen = false }: { title: string, children: React.ReactNode, defaultOpen?: boolean }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="border border-slate-200 rounded-lg overflow-hidden mb-3 bg-white">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 transition-colors"
            >
                <span className="font-bold text-slate-700 text-sm">{title}</span>
                <ChevronDown size={16} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-3 bg-white border-t border-slate-100">
                            <div className="grid grid-cols-2 gap-2">
                                {children}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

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
    const [activeLeftTab, setActiveLeftTab] = useState<'elements' | 'pages' | 'popups' | 'settings'>('elements');
    const [isPreviewMode, setIsPreviewMode] = useState(false);

    // Filter/Search State
    const [elementSearch, setElementSearch] = useState('');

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

    // Computed
    const activePage = site.pages.find(p => p.id === activePageId) || site.pages[0];
    const isSelectionActive = selectedBlockId || selectedRowId || selectedSectionId;

    // --- METHODS ---

    // Find the currently selected element object from the state
    const getSelectedElement = useMemo(() => {
        if (!isSelectionActive) return null;

        // Traverse helper
        const findInRows = (rows: FunnelRow[]): any => {
            for (const row of rows) {
                if (selectedRowId === row.id && !selectedBlockId && !selectedColumnId) return row;
                for (const col of row.columns) {
                    // Columns aren't currently editable directly in properties per se, but blocks are
                    if (col.blocks) {
                        const foundBlock = col.blocks.find(b => b.id === selectedBlockId);
                        if (foundBlock) return foundBlock;

                        // Check recursive structures (like Form or Nested Group)
                        for (const b of col.blocks) {
                            if (b.rows) {
                                const deep = findInRows(b.rows);
                                if (deep) return deep;
                            }
                        }
                    }
                }
            }
            return null;
        };

        const findInSection = (section: FunnelSection): any => {
            if (selectedSectionId === section.id && !selectedRowId) return section;
            return section.rows ? findInRows(section.rows) : null;
        };

        // Scope Search
        if (isGlobalSelection === 'header') return findInSection(site.header);
        if (isGlobalSelection === 'footer') return findInSection(site.footer);

        // Page Scope
        // 1. Check direct page sections
        if (activePage.sections) {
            for (const sec of activePage.sections) {
                const res = findInSection(sec);
                if (res) return res;
            }
        }

        return null;
    }, [isSelectionActive, selectedSectionId, selectedRowId, selectedBlockId, isGlobalSelection, site, activePage]);


    const handleElementUpdate = (updates: any) => {
        // Fix: isSelectedElement typo -> selectedElement
        if (!selectedElement) return;

        // Recursive helper to traverse and update
        const recursiveDeepUpdate = (nodes: any[], targetId: string, payload: any): any[] => {
            return nodes.map((node) => {
                // 1. Match Found
                if (node.id === targetId) {
                    const updatedNode = { ...node, ...payload };
                    // Handle deep merges if specific keys are provided
                    if (payload.style && node.style) {
                        updatedNode.style = { ...node.style, ...payload.style };
                    }
                    if (payload.content && node.content) {
                        updatedNode.content = { ...node.content, ...payload.content };
                    }
                    return updatedNode;
                }

                // 2. Traverse Children
                const newNode = { ...node };
                if (newNode.sections) newNode.sections = recursiveDeepUpdate(newNode.sections, targetId, payload);
                if (newNode.rows) newNode.rows = recursiveDeepUpdate(newNode.rows, targetId, payload);
                if (newNode.columns) newNode.columns = recursiveDeepUpdate(newNode.columns, targetId, payload);
                if (newNode.blocks) newNode.blocks = recursiveDeepUpdate(newNode.blocks, targetId, payload);

                // Nested groups
                if (newNode.type === 'nested_group' && newNode.rows) {
                    newNode.rows = recursiveDeepUpdate(newNode.rows, targetId, payload);
                }

                return newNode;
            });
        };

        // Scope Selection
        const newSite = { ...site };
        const targetId = selectedElement.id;

        if (isGlobalSelection === 'header') {
            if (newSite.header.rows) {
                newSite.header.rows = recursiveDeepUpdate(newSite.header.rows, targetId, updates);
            }
        } else if (isGlobalSelection === 'footer') {
            if (newSite.footer.rows) {
                newSite.footer.rows = recursiveDeepUpdate(newSite.footer.rows, targetId, updates);
            }
        } else {
            // Update Active Page Only
            const pIndex = newSite.pages.findIndex(p => p.id === activePageId);
            if (pIndex !== -1) {
                const newPage = { ...newSite.pages[pIndex] };
                if (newPage.sections) {
                    newPage.sections = recursiveDeepUpdate(newPage.sections, targetId, updates);
                }
                newSite.pages[pIndex] = newPage;
            }
        }

        setSite(newSite);
    };

    const handleDeleteElement = () => {
        if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) return;

        const recursivelyDelete = (items: any[], idToDelete: string): any[] => {
            return items.map(item => {
                if (item.id === idToDelete) return null; // Mark for deletion

                // Traverse down
                const newItem = { ...item };
                if (newItem.sections) newItem.sections = recursivelyDelete(newItem.sections, idToDelete);
                if (newItem.rows) newItem.rows = recursivelyDelete(newItem.rows, idToDelete);
                if (newItem.columns) newItem.columns = newItem.columns.map((c: any) => ({ ...c, blocks: recursivelyDelete(c.blocks || [], idToDelete) }));
                // Handle form/nested
                if (newItem.blocks) newItem.blocks = recursivelyDelete(newItem.blocks, idToDelete);

                return newItem;
            }).filter(i => i !== null);
        };

        // Scope
        const newSite = { ...site };
        if (isGlobalSelection === 'header') {
            // Cannot delete global section itself effectively here, logic handles rows/blocks
            // If selectedSectionId === header.id, we don't delete header, we just clear selection usually.
            if (selectedSectionId === site.header.id && !selectedRowId) {
                toast.error('لا يمكن حذف الرأس العام');
                return;
            }
            newSite.header.rows = recursivelyDelete(newSite.header.rows || [], selectedRowId || selectedBlockId || '');
        } else if (isGlobalSelection === 'footer') {
            if (selectedSectionId === site.footer.id && !selectedRowId) {
                toast.error('لا يمكن حذف التذييل العام');
                return;
            }
            newSite.footer.rows = recursivelyDelete(newSite.footer.rows || [], selectedRowId || selectedBlockId || '');
        } else {
            const pIndex = newSite.pages.findIndex(p => p.id === activePageId);
            if (pIndex !== -1) {
                const newPage = { ...newSite.pages[pIndex] };
                if (selectedSectionId && !selectedRowId) {
                    newPage.sections = newPage.sections.filter(s => s.id !== selectedSectionId);
                } else {
                    newPage.sections = recursivelyDelete(newPage.sections, selectedRowId || selectedBlockId || '');
                }
                newSite.pages[pIndex] = newPage;
            }
        }

        setSite(newSite);
        clearSelection();
        toast.success('تم الحذف');
    };

    const selectedElement = getSelectedElement;

    // 1. Handle Drop logic
    const handleDrop = (e: React.DragEvent, targetSectionId?: string, targetRowId?: string, targetColumnId?: string, isGlobalZone: 'header' | 'footer' | 'content' | null = null) => {
        e.preventDefault();
        e.stopPropagation();
        const type = e.dataTransfer.getData('dragType');
        if (!type) return;

        console.log(`Dropping ${type}. GlobalZone: ${isGlobalZone}. TargetSection: ${targetSectionId}, Row: ${targetRowId}, Col: ${targetColumnId}`);

        const newElement = createElement(type);
        const newSite = { ...site };

        // Helper to find context (updated to handle global zones properly)
        // Determine context
        if (isGlobalSelection === 'header' || isGlobalZone === 'header' || targetSectionId === newSite.header.id) {
            // Header context
        } else if (isGlobalSelection === 'footer' || isGlobalZone === 'footer' || targetSectionId === newSite.footer.id) {
            // Footer context
        } else {
            // Active Page context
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

            // We must traverse ALL potential places because targetSectionId is unique
            if (newSite.header.id === targetSectionId) visitSection(newSite.header);
            else if (newSite.footer.id === targetSectionId) visitSection(newSite.footer);
            else {
                const pIndex = newSite.pages.findIndex(p => p.id === activePageId);
                if (pIndex !== -1) newSite.pages[pIndex].sections.forEach(visitSection);
            }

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

            if (newSite.header.id === targetSectionId) visitSection(newSite.header);
            else if (newSite.footer.id === targetSectionId) visitSection(newSite.footer);
            else {
                const pIndex = newSite.pages.findIndex(p => p.id === activePageId);
                if (pIndex !== -1) newSite.pages[pIndex].sections.forEach(visitSection);
            }

            if (dropped) {
                toast.success('تمت إضافة الصف');
                setSite(newSite);
                return;
            }
        }

        // --- SCENARIO C: Drop New Section on Canvas (or Row implicitly wrapping) ---
        // This usually happens when dropping on the general canvas or zone empty area
        if (!targetSectionId || (isGlobalZone && !targetSectionId)) {

            // Auto-wrapping Logic
            let sectionToAdd: FunnelSection | any = newElement;

            // 1. If dropping a basic element (not section/row), wrap it in Section > Row > Column
            if (type !== 'section' && type !== 'row') {
                const wrapperSection = createElement('section');
                const wrapperRow = createElement('row');
                // createElement('row') ensures columns[0] exists
                if (wrapperRow.columns && wrapperRow.columns.length > 0) {
                    wrapperRow.columns[0].blocks.push(newElement);
                }
                wrapperSection.rows.push(wrapperRow);

                sectionToAdd = wrapperSection;

                // Auto-select the newly created element for immediate editing
                // We need to wait for state update, but we can set the IDs now since we generated them
                setTimeout(() => {
                    setSelectedSectionId(wrapperSection.id);
                    setSelectedRowId(wrapperRow.id);
                    setSelectedBlockId(newElement.id);
                }, 100);

                toast.success('تم إنشاء قسم جديد وتغليف العنصر تلقائياً');
            }
            // 2. If dropping a Row, wrap in Section
            else if (type === 'row') {
                const wrapper = createElement('section');
                wrapper.rows.push(newElement);
                sectionToAdd = wrapper;
                toast.success('تم إضافة صف جديد');
            }
            else {
                // It is a Section
                toast.success('تم إضافة قسم جديد');
            }

            if (isGlobalZone === 'header') {
                // Header/Footer are existing sections, so we append ROWS to them.
                // We cannot append a SECTION to a SECTION.
                // We only allow adding Rows or Elements (wrapped in rows) to Header/Footer.

                if (type === 'section') {
                    toast.error('الرأس (Header) هو قسم بحد ذاته. الرجاء إضافة صفوف (Rows) أو عناصر بداخله.');
                    return;
                }

                let rowToAdd = newElement;

                // If it was a basic element, we wrapped it in Sec->Row. We need that Row.
                if (type !== 'row' && type !== 'section') {
                    // We used the logic above to make 'sectionToAdd'.
                    // sectionToAdd is the wrapper section.
                    // The row is sectionToAdd.rows[0].
                    rowToAdd = sectionToAdd.rows[0];
                }

                if (!newSite.header.rows) newSite.header.rows = [];
                newSite.header.rows.push(rowToAdd);
                setSite(newSite);
                return;
            }

            if (isGlobalZone === 'footer') {
                if (type === 'section') {
                    toast.error('التذييل (Footer) هو قسم بحد ذاته. الرجاء إضافة صفوف (Rows) أو عناصر بداخله.');
                    return;
                }

                let rowToAdd = newElement;
                if (type !== 'row' && type !== 'section') {
                    rowToAdd = sectionToAdd.rows[0];
                }

                if (!newSite.footer.rows) newSite.footer.rows = [];
                newSite.footer.rows.push(rowToAdd);
                setSite(newSite);
                return;
            }

            // Normal Page Content
            const pIndex = newSite.pages.findIndex(p => p.id === activePageId);
            if (pIndex !== -1) {
                newSite.pages[pIndex].sections.push(sectionToAdd);
                setSite(newSite);
            }
            return;
        }

        toast.error('حدث خطأ أثناء الإفلات. تأكد من المكان الصحيح.');
    };

    // 2. Actions
    const handleSaveAction = async () => {
        setIsSaving(true);
        setTimeout(() => {
            onSave(site);
            setIsSaving(false);
            toast.success('تم حفظ التغييرات بنجاح');
        }, 1000);
    };

    const handlePreviewAction = () => {
        const previewWindow = window.open('', '_blank');
        if (previewWindow) {
            previewWindow.document.write('<h1>Preview Loading...</h1>');
            toast.info('تم فتح المعاينة');
        }
    };


    const handlePublishAction = () => {
        setIsPublished(true);
        // Simulate Save
        onSave(site);

        // Show Success
        toast.custom((t) => (
            <div className="bg-white border-2 border-green-500 rounded-xl p-4 shadow-2xl flex items-start gap-4 max-w-md animate-in fade-in slide-in-from-top-5">
                <div className="bg-green-100 p-2 rounded-full text-green-600">
                    <CheckCircle size={32} />
                </div>
                <div>
                    <h3 className="font-bold text-lg mb-1">مبروك! موقعك منشور الآن</h3>
                    <p className="text-gray-500 text-sm mb-3">يمكن للزوار الآن الوصول إلى موقعك عبر الرابط التالي:</p>
                    <div className="bg-gray-50 p-2 rounded border border-gray-200 text-xs font-mono text-gray-600 mb-3 break-all">
                        https://webly.ly/preview/{site.id || 'demo'}
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/preview/${site.id || 'demo'}`} target="_blank" className="bg-violet-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-violet-700 flex items-center gap-2">
                            <ArrowRightIcon size={14} />
                            زيارة الموقع
                        </Link>
                        <button onClick={() => toast.dismiss(t)} className="text-gray-400 hover:text-gray-600 px-3 py-2 text-xs font-bold">إغلاق</button>
                    </div>
                </div>
            </div>
        ), { duration: 10000 }); // Long duration

        onPublish();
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
        if (site.pages.length <= 1) {
            toast.error('لا يمكن حذف الصفحة الوحيدة');
            return;
        }
        const pageIndex = site.pages.findIndex(p => p.id === pageId);
        if (pageIndex === 0) {
            toast.error('لا يمكن حذف الصفحة الرئيسية');
            return;
        }
        if (!confirm('هل أنت متأكد؟')) return;

        const newPages = site.pages.filter(p => p.id !== pageId);
        setSite(prev => ({ ...prev, pages: newPages }));
        if (activePageId === pageId) setActivePageId(newPages[0].id);
        toast.success('تم حذف الصفحة');
    };

    const switchPage = (id: string) => {
        setActivePageId(id);
        clearSelection();
    };

    const togglePageSetting = (pageId: string, setting: 'hideHeader' | 'hideFooter') => {
        const newPages = site.pages.map(p => {
            if (p.id === pageId) {
                return { ...p, [setting]: !p[setting] };
            }
            return p;
        });
        setSite({ ...site, pages: newPages });
    };

    const clearSelection = () => {
        setSelectedBlockId(null);
        setSelectedSectionId(null);
        setSelectedRowId(null);
        setSelectedColumnId(null);
        setIsGlobalSelection(null);
    };


    // --- RENDERERS ---

    const renderHeaderFooter = (section: FunnelSection, type: 'header' | 'footer') => {
        const isHidden = type === 'header' ? activePage.hideHeader : activePage.hideFooter;
        if (isHidden) {
            return (
                <div className="w-full h-8 bg-stripes-gray opacity-50 flex items-center justify-center text-[10px] text-slate-400 select-none border-y border-slate-200">
                    <EyeOff size={12} className="mr-2" />
                    {type === 'header' ? 'الرأس مخفي في هذه الصفحة' : 'التذييل مخفي في هذه الصفحة'}
                </div>
            )
        }

        const isSelected = isGlobalSelection === type;

        return (
            <div
                className={`
                    relative group w-full transition-all border-b border-gray-100/50
                    ${isSelected ? 'outline-2 outline-orange-500 z-10' : 'hover:outline-2 hover:outline-orange-200'}
                `}
                onClick={(e) => {
                    e.stopPropagation();
                    setIsGlobalSelection(type);
                    setSelectedSectionId(section.id);
                    toast.info(
                        type === 'header' ? 'تنبيه: أنت تعدل رأس الصفحة العام' : 'تنبيه: أنت تعدل تذييل الصفحة العام',
                        { description: 'التغييرات هنا ستؤثر على كل صفحات الموقع.' }
                    );
                }}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onDrop={(e) => handleDrop(e, section.id, undefined, undefined, type)}
            >
                {/* Global Label Tag */}
                <div className={`
                    absolute top-0 right-4 -translate-y-px bg-orange-500 text-white text-[10px] px-3 py-1 rounded-b-md shadow-sm z-20 font-bold flex items-center gap-1
                    transition-transform duration-200
                    ${isSelected || isGlobalSelection === type ? 'translate-y-0' : '-translate-y-full group-hover:translate-y-0'}
                `}>
                    <Globe size={10} />
                    {type === 'header' ? 'رأس الصفحة (عام)' : 'تذييل الصفحة (عام)'}
                </div>

                <div className="min-h-[100px] relative bg-white">
                    {(!section.rows || section.rows.length === 0) ? (
                        <div className="flex flex-col items-center justify-center h-[120px] border-2 border-dashed border-orange-200/50 rounded-lg m-4 bg-orange-50/50 text-orange-400 text-sm gap-2">
                            <Layout size={24} className="opacity-50" />
                            <span>{type === 'header' ? 'منطقة الرأس (Global Header)' : 'منطقة التذييل (Global Footer)'}</span>
                            <span className="text-xs opacity-70">اسحب "صف" (Row) هنا لإضافة محتوى</span>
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
                            onDrop={(e, sid, rid, cid) => handleDrop(e, sid || section.id, rid, cid, type)}
                        />
                    )}
                </div>
            </div>
        );
    };

    const renderRightSidebar = () => {
        // --- 1. PROPERTIES MODE ---
        if (isSelectionActive && selectedElement) {
            const type = selectedBlockId ? 'block' : selectedRowId ? 'row' : 'section';

            return (
                <PropertiesPanel
                    element={selectedElement}
                    elementType={type}
                    onUpdate={handleElementUpdate}
                    onClose={clearSelection}
                    onDelete={handleDeleteElement}
                />
            );
        }

        // --- 2. MAIN TABS MODE ---
        return (
            <div className="w-[320px] bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden shrink-0 z-20">
                {/* Fixed Sticky Tabs */}
                <div className="flex bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
                    {['elements', 'pages', 'popups', 'settings'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveLeftTab(tab as any)}
                            className={`flex-1 py-4 flex flex-col items-center gap-1.5 transition-all relative
                                ${activeLeftTab === tab ? 'text-violet-600 bg-violet-50/50' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}
                            `}
                        >
                            {tab === 'elements' && <Box size={20} />}
                            {tab === 'pages' && <Layers size={20} />}
                            {tab === 'popups' && <MessageSquare size={20} />}
                            {tab === 'settings' && <Settings size={20} />}
                            <span className="text-[11px] font-bold">
                                {tab === 'elements' ? 'العناصر' : tab === 'pages' ? 'الصفحات' : tab === 'popups' ? 'النوافذ' : 'الإعدادات'}
                            </span>
                            {activeLeftTab === tab && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-600"></span>}
                        </button>
                    ))}
                </div>

                {/* Tab Content Area */}
                <div className="flex-1 overflow-y-auto bg-slate-50 p-4 custom-scrollbar">

                    {/* A. ELEMENTS TAB */}
                    {activeLeftTab === 'elements' && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-left-2 duration-300">
                            {/* Search */}
                            <div className="relative mb-2">
                                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                <input
                                    type="text"
                                    placeholder="بحث عن عنصر..."
                                    value={elementSearch}
                                    onChange={(e) => setElementSearch(e.target.value)}
                                    className="w-full pl-4 pr-9 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-violet-500 outline-none"
                                />
                            </div>
                            <AccordionItem title="التخطيط (Layout)" defaultOpen={true}>
                                <DraggableItem type="section" label="قسم" icon={<Layout size={18} />} isSection />
                                <DraggableItem type="row" label="صف" icon={<Columns size={18} />} isSection />
                            </AccordionItem>
                            <AccordionItem title="النصوص والوسائط" defaultOpen={true}>
                                <DraggableItem type="headline" label="عنوان" icon={<Type size={22} />} />
                                <DraggableItem type="text" label="نص" icon={<Type size={18} />} />
                                <DraggableItem type="image" label="صورة" icon={<ImageIcon size={18} />} />
                                <DraggableItem type="video" label="فيديو" icon={<Video size={18} />} />
                            </AccordionItem>
                            <AccordionItem title="التفاعل" defaultOpen={false}>
                                <DraggableItem type="button" label="زر" icon={<MousePointerClick size={18} />} />
                                <DraggableItem type="form" label="نموذج" icon={<FormInput size={18} />} />
                            </AccordionItem>
                        </div>
                    )}

                    {/* B. PAGES TAB */}
                    {activeLeftTab === 'pages' && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-left-2 duration-300">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">هيكل الموقع</h3>
                                <button onClick={addNewPage} className="text-violet-600 bg-violet-50 hover:bg-violet-100 p-1.5 rounded-lg"><Plus size={16} /></button>
                            </div>

                            <div className="space-y-2">
                                {site.pages.map((page, idx) => (
                                    <div key={page.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                        {/* Page Row */}
                                        <div
                                            onClick={() => switchPage(page.id)}
                                            className={`p-3 cursor-pointer flex items-center justify-between hover:bg-slate-50 transition-colors ${activePageId === page.id ? 'bg-violet-50/50 border-b border-violet-100' : ''}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold ${activePageId === page.id ? 'bg-violet-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{idx + 1}</span>
                                                <span className={`text-sm font-bold ${activePageId === page.id ? 'text-violet-900' : 'text-slate-700'}`}>{page.name}</span>
                                            </div>
                                            <div className="flex gap-1">
                                                {idx !== 0 && (
                                                    <button onClick={(e) => { e.stopPropagation(); deletePage(page.id) }} className="text-slate-400 hover:text-red-500 p-1"><Trash2 size={14} /></button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Page Settings (Visible for Active Page Only or can be collapsible) */}
                                        {activePageId === page.id && (
                                            <div className="bg-slate-50 p-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                                                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none hover:text-violet-700">
                                                    <input type="checkbox" checked={page.hideHeader || false} onChange={() => togglePageSetting(page.id, 'hideHeader')} className="rounded border-slate-300 text-violet-600 focus:ring-violet-500 accent-violet-600 w-3.5 h-3.5" />
                                                    إخفاء الرأس (Header)
                                                </label>
                                                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none hover:text-violet-700">
                                                    <input type="checkbox" checked={page.hideFooter || false} onChange={() => togglePageSetting(page.id, 'hideFooter')} className="rounded border-slate-300 text-violet-600 focus:ring-violet-500 accent-violet-600 w-3.5 h-3.5" />
                                                    إخفاء التذييل (Footer)
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* C. POPUPS & D. SETTINGS (Simplified) */}
                    {(activeLeftTab === 'popups' || activeLeftTab === 'settings') && (
                        <div className="text-center py-10 opacity-50">
                            <Settings size={32} className="mx-auto mb-2 text-slate-300" />
                            <p className="text-sm">قريباً...</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="h-screen w-full flex flex-col bg-slate-50 overflow-hidden font-sans rtl" dir="rtl">
            {/* TOP NAVIGATION */}
            <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-50 shadow-sm shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg"><ArrowRightIcon size={18} className="text-slate-500" /></button>
                    <span className="font-bold text-slate-800">محرر الموقع (Global Sections)</span>
                </div>
                <div className="flex items-center bg-slate-100 rounded-lg p-1">
                    <button onClick={() => setViewDevice('desktop')} className={`p-1.5 rounded ${viewDevice === 'desktop' ? 'bg-white shadow text-violet-600' : 'text-slate-400'}`}><Monitor size={16} /></button>
                    <button onClick={() => setViewDevice('tablet')} className={`p-1.5 rounded ${viewDevice === 'tablet' ? 'bg-white shadow text-violet-600' : 'text-slate-400'}`}><Tablet size={16} /></button>
                    <button onClick={() => setViewDevice('mobile')} className={`p-1.5 rounded ${viewDevice === 'mobile' ? 'bg-white shadow text-violet-600' : 'text-slate-400'}`}><Smartphone size={16} /></button>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleSaveAction} disabled={isSaving} className="px-4 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-200 disabled:opacity-50">
                        {isSaving ? 'جاري الحفظ...' : 'حفظ مسودة'}
                    </button>
                    <button onClick={handlePublishAction} className="px-5 py-1.5 bg-violet-600 text-white rounded-lg text-sm font-bold shadow hover:bg-violet-700 flex items-center gap-2">
                        {isPublished ? <CheckCircle size={16} /> : <Globe size={16} />}
                        <span>{isPublished ? 'تم النشر' : 'نشر الموقع'}</span>
                    </button>
                </div>
            </div>

            {/* MAIN WORKSPACE */}
            <div className="flex-1 flex overflow-hidden">
                {renderRightSidebar()}

                <div className="flex-1 bg-slate-100/50 relative overflow-hidden flex flex-col items-center justify-center" onClick={() => { if (isSelectionActive) clearSelection(); }}>
                    <div className={`
                         bg-white shadow-2xl overflow-y-auto transition-all scrollbar-hide flex flex-col
                         ${viewDevice === 'desktop' ? 'w-full h-full' : ''}
                         ${viewDevice === 'tablet' ? 'w-[768px] h-[95%] rounded-xl border-8 border-slate-800' : ''}
                         ${viewDevice === 'mobile' ? 'w-[375px] h-[95%] rounded-[2rem] border-8 border-slate-800' : ''}
                    `}>
                        {/* 1. Global Header */}
                        {renderHeaderFooter(site.header, 'header')}

                        {/* 2. Page Content */}
                        <div
                            className="flex-1 bg-slate-50/10 min-h-[300px] relative"
                            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                            onDrop={(e) => handleDrop(e, undefined, undefined, undefined, 'content')}
                        >
                            {activePage.sections.length === 0 ? (
                                <div className="p-12 text-center text-slate-300 pointer-events-none mt-10">
                                    <LayoutGrid size={48} className="mx-auto mb-4 opacity-50" />
                                    <p>محتوى الصفحة فارغ</p>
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
                                        className={`relative group transition-all ${selectedSectionId === section.id ? 'outline-2 outline-violet-500 z-10' : 'hover:outline-2 hover:outline-blue-200'}`}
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
                                            onDrop={(e, sid, rid, cid) => handleDrop(e, sid || section.id, rid, cid, 'content')}
                                        />
                                    </div>
                                ))
                            )}
                        </div>

                        {/* 3. Global Footer */}
                        {renderHeaderFooter(site.footer, 'footer')}

                    </div>
                </div>
            </div>
        </div>
    );
};
