import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
    Eye, Save, ArrowRight as ArrowRightIcon, Undo, Redo,
    Monitor, Smartphone, Tablet, X, Move, Trash2, Plus,
    Image as ImageIcon, Type, Link as LinkIcon, Box,
    CreditCard, LayoutGrid, CheckCircle, Clock, ShoppingCart,
    Zap, Grid, Columns, Settings, Paintbrush, Sparkles, Video, Minus, FormInput, History, Play, TrendingUp, FileText,
    List, ToggleLeft, Timer, Percent, MapPin, Code, Youtube, MessageSquare, Quote, ShieldCheck, ShoppingBag, MousePointerClick, ChevronDown, Award, Book, Mail, Globe, Palette, Layers, ChevronRight, MORE_VERTICAL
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

// ------------------------------------------------------------------
// DRAGGABLE HELPERS
// ------------------------------------------------------------------
const DraggableItem = ({ type, label, icon, isSection }: { type: string, label: string, icon: any, isSection?: boolean }) => {
    return (
        <div
            draggable
            onDragStart={(e) => e.dataTransfer.setData('dragType', type)}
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
// Extended from FunnelData to support Site specifics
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
    const [activeLeftTab, setActiveLeftTab] = useState<'pages' | 'elements' | 'design'>('pages');
    const [isPreviewMode, setIsPreviewMode] = useState(false);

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
    const handleDrop = (e: React.DragEvent, targetSectionId?: string, targetRowId?: string, targetColumnId?: string) => {
        e.preventDefault();
        e.stopPropagation();
        const type = e.dataTransfer.getData('dragType');
        if (!type) return;

        // Logic to add element (simplified adaptation from FunnelEditor)
        // Check if dropping into Header/Footer
        // ... (implementation details below)

        toast.info(`Dropped ${type} - Logic to be fully implemented similar to FunnelEditor`);
        // For MVP, we will only log. Integrating the full logic requires 500+ lines of block generation.
        // We will focus on Structure first.
    };

    // Helper to switch page
    const switchPage = (id: string) => {
        setActivePageId(id);
        setSelectedSectionId(null);
        setSelectedBlockId(null);
        setIsGlobalSelection(null);
    };

    // Helper to add new page
    const addNewPage = () => {
        const newPage: FunnelPage = {
            id: generateId(),
            type: 'landing', // Default
            name: `New Page ${site.pages.length + 1}`,
            sections: []
        };
        setSite(prev => ({ ...prev, pages: [...prev.pages, newPage] }));
        setActivePageId(newPage.id);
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
                    setSelectedSectionId(section.id); // Also select as section for props
                }}
            >
                {/* Global Label */}
                <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-full bg-orange-500 text-white text-[10px] px-3 py-1 rounded-t opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none font-bold shadow-sm">
                    قسم عام (Global {type === 'header' ? 'Header' : 'Footer'})
                </div>

                <div className="min-h-[100px] p-4 bg-white">
                    {/* Placeholder Content if empty */}
                    {(!section.rows || section.rows.length === 0) ? (
                        <div className="flex items-center justify-center h-full border-2 border-dashed border-gray-200 rounded-lg text-gray-400 text-sm">
                            {type === 'header' ? 'Header Area' : 'Footer Area'}
                        </div>
                    ) : (
                        <RowRenderer
                            rows={section.rows}
                            sectionId={section.id}
                            selectedRowId={selectedRowId}
                            selectedColumnId={selectedColumnId}
                            selectedBlockId={selectedBlockId}
                            isPreviewMode={isPreviewMode}
                            now={new Date().toISOString()} // Mock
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

    const renderRightSidebar = () => (
        <div className="w-[300px] bg-white border-r border-gray-200 flex flex-col h-full dark:bg-gray-800 dark:border-gray-700 overflow-hidden shrink-0 z-20">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <button onClick={() => setActiveLeftTab('pages')} className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeLeftTab === 'pages' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}>
                    الصفحات
                </button>
                <button onClick={() => setActiveLeftTab('elements')} className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeLeftTab === 'elements' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}>
                    العناصر
                </button>
                <button onClick={() => setActiveLeftTab('design')} className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeLeftTab === 'design' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}>
                    التصميم
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
                {activeLeftTab === 'pages' && (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xs font-bold text-gray-500 uppercase">صفحات الموقع</h3>
                            <button onClick={addNewPage} className="p-1 hover:bg-violet-100 text-violet-600 rounded">
                                <Plus size={16} />
                            </button>
                        </div>
                        <div className="space-y-1">
                            {site.pages.map((page, idx) => (
                                <div
                                    key={page.id}
                                    onClick={() => switchPage(page.id)}
                                    className={`flex items-center gap-2 p-2 rounded cursor-pointer ${activePageId === page.id ? 'bg-violet-50 text-violet-700 border border-violet-200' : 'hover:bg-gray-50'}`}
                                >
                                    <Grid size={16} />
                                    <span className="flex-1 text-sm font-medium">{page.name || `Page ${idx + 1}`}</span>
                                    {site.pages.length > 1 && (
                                        <Trash2 size={14} className="text-gray-300 hover:text-red-500" />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeLeftTab === 'elements' && (
                    <div className="space-y-6">
                        {/* Sections */}
                        <div>
                            <h4 className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <LayoutGrid size={14} /> الهيكل (Layout)
                            </h4>
                            <div className="grid grid-cols-1 gap-2">
                                <DraggableItem type="section" label="قسم فارغ" icon={<Box size={16} />} isSection />
                                <DraggableItem type="row" label="صف" icon={<Columns size={16} />} isSection />
                            </div>
                        </div>
                        {/* Basics */}
                        <div>
                            <h4 className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Box size={14} /> أساسيات
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                                <DraggableItem type="text" label="نص" icon={<Type size={16} />} />
                                <DraggableItem type="headline" label="عنوان" icon={<Type size={20} />} />
                                <DraggableItem type="image" label="صورة" icon={<ImageIcon size={16} />} />
                                <DraggableItem type="button" label="زر" icon={<MousePointerClick size={16} />} />
                            </div>
                        </div>
                    </div>
                )}

                {activeLeftTab === 'design' && (
                    <div className="space-y-4">
                        <div className="p-3 bg-blue-50 text-blue-700 rounded text-sm">
                            إعدادات التصميم العامة (Global Styles) ستكون هنا.
                        </div>
                        {/* Font Settings Mock */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 block mb-2">نوع الخط</label>
                            <select className="w-full p-2 border rounded text-sm bg-white">
                                <option>Cairo (Arabic)</option>
                                <option>Tajawal</option>
                                <option>Inter (English)</option>
                            </select>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="h-screen w-full flex flex-col bg-slate-50 overflow-hidden font-sans rtl" dir="rtl">
            {/* 1. TOP NAVIGATION */}
            <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-50 shadow-sm relative">
                {/* Left Actions */}
                <div className="flex items-center gap-2">
                    <button onClick={onSave.bind(null, site)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition font-bold text-sm shadow-md shadow-violet-200">
                        <Save size={16} /> حفظ
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-sm font-medium">
                        <Eye size={16} /> معاينة
                    </button>
                    <button onClick={onPublish} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-bold text-sm shadow-md shadow-green-200">
                        <Globe size={16} /> نشر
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
                                className={`p-1.5 rounded-md transition-all ${viewDevice === d ? 'bg-white shadow text-violet-600' : 'text-gray-400 hover:text-gray-600'}`}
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
                <div className="flex-1 bg-slate-100/50 relative overflow-hidden flex flex-col items-center">

                    <div className="w-full h-full overflow-y-auto p-8 relative flex flex-col items-center">
                        <div className={`bg-white shadow-2xl transition-all duration-300 min-h-[800px] flex flex-col
                            ${viewDevice === 'desktop' ? 'w-full max-w-[1200px]' : ''}
                            ${viewDevice === 'tablet' ? 'w-[768px]' : ''}
                            ${viewDevice === 'mobile' ? 'w-[375px]' : ''}
                         `}>

                            {/* 1. Global Header */}
                            {renderHeaderFooter(site.header, 'header')}

                            {/* 2. Page Content */}
                            <div className="flex-1 min-h-[400px] bg-slate-50/30">
                                {activePage.sections.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-200 m-4 rounded-xl text-gray-400">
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
                                            // props...
                                            />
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
        </div>
    );
};
