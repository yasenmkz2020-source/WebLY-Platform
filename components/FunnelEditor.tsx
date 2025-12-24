import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Eye, Save, ArrowRight as ArrowRightIcon, Undo, Redo,
    Monitor, Smartphone, Tablet, X, Move, Trash2, Plus,
    Image as ImageIcon, Type, Link as LinkIcon, Box,
    CreditCard, LayoutGrid, CheckCircle, Clock, ShoppingCart,
    Zap, Grid, Columns, Settings, Paintbrush, Sparkles, Video, Minus, FormInput, History, Play, TrendingUp, FileText,
    List, ToggleLeft, Timer, Percent, MapPin, Code, Youtube, MessageSquare, Quote, ShieldCheck, ShoppingBag, MousePointerClick, ChevronDown, Award, Book, Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FunnelData, FunnelPage, FunnelSection, FunnelBlock, SavedBlock, FunnelRow, FunnelColumn } from '../types';
import { FunnelAnalytics } from './FunnelAnalytics';
import { SavedBlocksLibrary, saveToLibrary } from './SavedBlocksLibrary';
import { FunnelHistoryPanel, saveHistorySnapshot } from './FunnelHistoryPanel';
import { HtmlEmbedBlock } from './blocks/HtmlEmbedBlock';
import { FormInputBlock } from './blocks/FormInputBlock';
import { ButtonBlock } from './blocks/ButtonBlock';
import { FileDownloadBlock } from './blocks/FileDownloadBlock';
import { UpsellBlock } from './blocks/UpsellBlock';
import { StableVideoEmbed } from './blocks/StableVideoEmbed';
import { BlockRenderer } from './BlockRenderer';
import { BLOCK_SCHEMAS } from './BlockSchemas';
import { ColorPicker } from './ColorPicker';
import { ImageUploadControl } from './ImageUploadControl';
import { SpacingControl } from './SpacingControl';
import { ShadowControl } from './ShadowControl';
import { FloatingElementToolbar } from './FloatingElementToolbar';
import { RowRenderer } from './RowRenderer';
import { ErrorBoundary } from './ErrorBoundary';
import { MarketingTagsPicker } from './MarketingTagsPicker';

// ------------------------------------------------------------------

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
        }, 500); // 500ms debounce
        return () => clearTimeout(handler);
    }, [localValue]);

    return (
        <input
            {...props}
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
        />
    );
};

interface FunnelEditorProps {
    funnel: FunnelData | null;
    onSave: (funnel: FunnelData) => void;
    onBack: () => void;
    onPublish: () => void;
}

// Recursive Helper to find and update a column by ID anywhere in the row tree
const updateColumnRecursive = (rows: FunnelRow[], targetColId: string, updateFn: (col: any) => any): FunnelRow[] => {
    return rows.map(row => ({
        ...row,
        columns: row.columns.map(col => {
            if (col.id === targetColId) {
                return updateFn(col);
            }
            // Check deeper in blocks
            const updatedBlocks = col.blocks?.map(block => {
                if (block.type === 'nested_group' && block.rows) {
                    return {
                        ...block,
                        rows: updateColumnRecursive(block.rows, targetColId, updateFn)
                    };
                }
                return block;
            });
            return { ...col, blocks: updatedBlocks };
        })
    }));
};

const findColumnRecursive = (rows: FunnelRow[], targetColId: string): any | null => {
    for (const row of rows) {
        for (const col of row.columns) {
            if (col.id === targetColId) return col;
            if (col.blocks) {
                for (const block of col.blocks) {
                    if (block.type === 'nested_group' && block.rows) {
                        const found = findColumnRecursive(block.rows, targetColId);
                        if (found) return found;
                    }
                }
            }
        }
    }
    return null;
};

const updateRowRecursive = (rows: FunnelRow[], targetRowId: string, updateFn: (row: any) => any): FunnelRow[] => {
    return rows.map(row => {
        if (row.id === targetRowId) {
            return updateFn(row);
        }
        // Check content of columns
        const updatedColumns = row.columns.map(col => ({
            ...col,
            blocks: col.blocks?.map(block => {
                if (block.type === 'nested_group' && block.rows) {
                    return {
                        ...block,
                        rows: updateRowRecursive(block.rows, targetRowId, updateFn)
                    };
                }
                return block;
            })
        }));
        return { ...row, columns: updatedColumns };
    });
};

const updateBlockInRowsRecursive = (rows: FunnelRow[], targetBlockId: string, updateFn: (b: any) => any): FunnelRow[] => {
    return rows.map(row => ({
        ...row,
        columns: row.columns.map(col => ({
            ...col,
            blocks: col.blocks?.map(block => {
                if (block.id === targetBlockId) {
                    return updateFn(block);
                }
                if (block.type === 'nested_group' && block.rows) {
                    return {
                        ...block,
                        rows: updateBlockInRowsRecursive(block.rows, targetBlockId, updateFn)
                    };
                }
                return block;
            }) || []
        }))
    }));
};



// ------------------------------------------------------------------
// MOCK DATA GENERATORS
// ------------------------------------------------------------------
const generateId = () => Math.random().toString(36).substr(2, 9);

const MOCK_SECTION_TEMPLATES: Record<string, Partial<FunnelSection>> = {
    'hero': {
        type: 'hero',
        style: { backgroundColor: '#ffffff', textColor: '#1f2937', paddingY: 'lg', textAlign: 'center' },
        content: { headline: 'عنوان رئيسي جذاب', subheadline: 'وصف الصفحة', buttonText: 'دعوة لاتخاذ إجراء' },
        blocks: []
    },
    'features': {
        type: 'features',
        style: { backgroundColor: '#f9fafb', textColor: '#1f2937', paddingY: 'md', textAlign: 'center' },
        content: { items: [{ title: 'ميزة 1', description: 'شرح', icon: 'Zap' }] },
        blocks: []
    },
    'generic': {
        type: 'section',
        style: { backgroundColor: '#ffffff', textColor: '#1f2937', paddingY: 'md', textAlign: 'center' },
        content: {},
        blocks: []
    },
    'checkout_form': {
        type: 'checkout_form',
        style: { backgroundColor: '#ffffff', textColor: '#1f2937', paddingY: 'md', textAlign: 'center' },
        content: { headline: 'أكمل طلبك', buttonText: 'دفع', price: 99, currency: 'USD' },
        blocks: []
    }
};

const MOCK_BLOCK_TEMPLATES: Record<string, Partial<FunnelBlock>> = {
    'text': { type: 'text', content: { text: 'نص إضافي يمكنك تحريره.', align: 'center' }, style: {} },
    'paragraph': { type: 'paragraph', content: { text: 'اكتب فقرة كاملة تشرح مميزات المنتج أو الخدمة التي تقدمها بشكل مفصل وجذاب للعميل.', align: 'right' }, style: { fontSize: '16px', lineHeight: '1.6' } },
    'headline': { type: 'headline', content: { text: 'عنوان رئيسي جذاب', align: 'center' }, style: { fontSize: '32px', fontWeight: 'bold' } },
    'button': { type: 'button', content: { text: 'اضغط هنا', url: '#', action: 'url', align: 'center', width: 'auto' }, style: { backgroundColor: '#7c3aed', color: '#fff', paddingY: '12px', paddingX: '32px', borderRadius: '8px' } },
    'image': { type: 'image', content: { url: 'https://placehold.co/600x400', align: 'center', width: '100%' }, style: { borderRadius: '8px' } },
    'video': { type: 'video', content: { videoUrl: '', videoType: 'auto', align: 'center' }, style: { width: '100%', borderRadius: '12px', playButtonStyle: 'كلاسيكي (مثلث)' } },
    'input': { type: 'input', content: { placeholder: 'أدخل نصاً...', label: 'عنوان الحقل', inputType: 'text', required: true, align: 'right' }, style: { width: '100%', paddingY: '10px' } },
    'textarea': { type: 'input', content: { placeholder: 'اكتب رسالتك...', label: 'الرسالة', inputType: 'textarea', required: true }, style: { width: '100%' } },
    'select': { type: 'input', content: { placeholder: 'اختر خياراً...', label: 'القائمة', inputType: 'select', options: ['خيار 1', 'خيار 2', 'خيار 3'] }, style: { width: '100%' } },
    'checkbox': { type: 'input', content: { label: 'أوافق على الشروط والأحكام', inputType: 'checkbox' }, style: {} },
    'divider': { type: 'divider', content: { width: '100%', align: 'center' }, style: { borderTop: '2px solid #e5e7eb', margin: '20px 0' } },
    'spacer': { type: 'spacer', content: { text: '' }, style: { height: '32px' } },
    'icon': { type: 'icon', content: { icon: 'CheckCircle', align: 'center' }, style: { color: '#7c3aed', fontSize: '48px' } },

    // Design Elements
    'accordion': { type: 'accordion', content: { questions: [{ q: 'السؤال الأول؟', a: 'الإجابة هنا.', isOpen: true }, { q: 'السؤال الثاني؟', a: 'الإجابة الثانية.' }] }, style: { backgroundColor: '#f9fafb', borderRadius: '8px' } },
    'tabs': { type: 'tabs', content: { tabs: [{ label: 'التبويب 1', content: 'محتوى التبويب الأول', active: true }, { label: 'التبويب 2', content: 'محتوى التبويب الثاني' }] }, style: {} },
    'pricing-table': { type: 'pricing-table', content: { title: 'الباقة الأساسية', price: '99', currency: '$', features: ['ميزة 1', 'ميزة 2', 'ميزة 3'], buttonText: 'اشترك الآن' }, style: { backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', shadow: 'lg' } },
    'testimonial': { type: 'testimonial', content: { name: 'أحمد محمد', role: 'مدير تسويق', quote: 'هذا المنتج غير حياتي للأفضل!', rating: 5, avatar: 'https://i.pravatar.cc/150?u=1' }, style: { backgroundColor: '#fff', shadow: 'md', borderRadius: '12px' } },
    'quote': { type: 'quote', content: { text: 'النجاح هو مجموع جهود صغيرة تتكرر يوماً تلو الآخر.', align: 'center' }, style: { fontSize: '20px', fontStyle: 'italic', border: 'none' } },
    'guarantee': { type: 'guarantee', content: { text: 'ضمان استرداد الأموال لمدة 30 يوماً', align: 'center' }, style: { border: '2px dashed #16a34a', backgroundColor: '#f0fdf4', color: '#166534', borderRadius: '8px' } },
    'feature-block': { type: 'feature-block', content: { title: 'ميزة رائعة', text: 'شرح تفصيلي للميزة.', icon: 'Zap', align: 'center' }, style: { backgroundColor: '#fff', paddingY: '20px', borderRadius: '8px' } },

    // Interactive
    'countdown': {
        type: 'countdown',
        content: {
            deadline: new Date(Date.now() + 86400000).toISOString(),
            align: 'center',
            timerStyle: 'circular',
            labelDays: 'أيام',
            labelHours: 'ساعات',
            labelMinutes: 'دقائق',
            labelSeconds: 'ثواني'
        },
        style: {
            backgroundColor: 'transparent',
            color: '#fff',
            numberColor: '#dc2626',
            labelColor: '#4b5563',
            borderRadius: '8px',
            paddingY: 'md'
        }
    },
    'progress-bar': { type: 'progress-bar', content: { width: '75%', text: 'اكتمل 75% من العرض', align: 'center' }, style: { backgroundColor: '#e5e7eb', accentColor: '#7c3aed', height: '20px', borderRadius: '99px' } },
    'map': { type: 'map', content: { mapAddress: 'Riyadh, Saudi Arabia', height: '300px' }, style: { borderRadius: '12px' } },

    // Media
    'pdf': { type: 'pdf', content: { fileUrl: '#', text: 'تحميل ملف PDF' }, style: { backgroundColor: '#f3f4f6', paddingY: '20px', borderRadius: '8px' } },
    'file': { type: 'file', content: { fileUrl: '', text: 'اضغط للتحميل', fileName: '' }, style: { backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '8px' } },
    'html-embed': { type: 'html-embed', content: { code: '<div style="padding:10px; background:#eee;">HTML Code</div>' }, style: {} },
    'background-video': { type: 'background-video', content: { videoId: 'demo' }, style: {} },

    // Forms & Funnel
    'multi-step-form': { type: 'multi-step-form', content: { steps: ['المعلومات', 'الدفع'], align: 'center' }, style: {} },
    'order-bump': { type: 'order-bump', content: { bumpOffer: { product: 'كتاب إضافي', price: 27, description: 'نعم! أريد إضافة هذا الكتاب إلى طلبي بسعر خاص.', isChecked: false } }, style: { border: '2px dashed #ef4444', backgroundColor: '#fef2f2', borderRadius: '8px' } },
    'upsell-block': {
        type: 'upsell-block',
        content: {
            headline: 'انتظر! عرض خاص لمرة واحدة',
            subheadline: 'أضف هذا المنتج إلى طلبك الآن واحصل على خصم 50% فورا.',
            price: 47,
            comparePrice: 97,
            currency: '$',
            buttonText: 'نعم، أضف هذا العرض',
            offerTitle: 'عرض خاص (One Time Offer)',
            imageUrl: 'https://placehold.co/600x400',
            benefits: ['توفير هائل في السعر', 'شحن مجاني مع طلبك الحالي', 'ضمان استرداد الأموال'],
            action: 'next_step'
        },
        style: { backgroundColor: '#fff', border: '2px solid #7c3aed', borderRadius: '12px', shadow: 'xl' }
    },
    'order-summary': { type: 'order-summary', content: { items: [{ name: 'المنتج الرئيسي', price: 99 }] }, style: { backgroundColor: '#f9fafb', borderRadius: '8px' } },
};

export const FunnelEditor: React.FC<FunnelEditorProps> = ({ funnel: initialFunnel, onSave, onBack, onPublish }) => {

    // --- STATE ---
    const [funnel, setFunnel] = useState<FunnelData | null>(initialFunnel);
    const [activePageId, setActivePageId] = useState<string>('');
    const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
    const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
    const [selectedColumnId, setSelectedColumnId] = useState<string | null>(null);
    const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
    const [hoveringElement, setHoveringElement] = useState<{ id: string, type: 'section' | 'row' | 'column' | 'block' } | null>(null);
    const [hoveredElementRect, setHoveredElementRect] = useState<DOMRect | null>(null);
    const [viewDevice, setViewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
    const [isSaving, setIsSaving] = useState(false);
    const [activeSidebarTab, setActiveSidebarTab] = useState<'elements' | 'blocks'>('elements');
    const [isLibraryExpanded, setIsLibraryExpanded] = useState(true);
    const [isFormsExpanded, setIsFormsExpanded] = useState(true);
    const [isFeaturesExpanded, setIsFeaturesExpanded] = useState(false);
    const [isPaymentExpanded, setIsPaymentExpanded] = useState(false);
    const [activeRightTab, setActiveRightTab] = useState<'properties' | 'history'>('properties');
    const [saveTrigger, setSaveTrigger] = useState(0);

    // AI State
    // AI State (Removed)

    // Workspace Mode
    const [mode, setMode] = useState<'editor' | 'analytics'>('editor');
    // Preview Mode
    const [isPreviewMode, setIsPreviewMode] = useState(false);

    // Hover Timeout Ref
    const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

    // Color Picker State
    const [activeColorPicker, setActiveColorPicker] = useState<{ key: string, anchorRect: { top: number, left: number, bottom: number, right: number } } | null>(null);

    // Initial Mock Data and ESC Listener
    useEffect(() => {
        if (!funnel) {
            const mock: FunnelData = {
                id: '123', name: 'قمع تجريبي', brandColor: '#7c3aed', template: 'business',
                productName: 'منتج رائع', productDescription: '', price: 100, createdAt: new Date().toISOString(),
                pages: [
                    { id: 'p1', type: 'landing', name: 'العرض الرئيسي', sections: [{ ...MOCK_SECTION_TEMPLATES['hero'], id: 's1', blocks: [] } as FunnelSection] },
                    { id: 'p2', type: 'checkout', name: 'الدفع', sections: [{ ...MOCK_SECTION_TEMPLATES['checkout_form'], id: 's2', blocks: [] } as FunnelSection] },
                    { id: 'p3', type: 'upsell', name: 'عرض خاص (OTO)', sections: [{ ...MOCK_SECTION_TEMPLATES['generic'], id: 's3', blocks: [] } as FunnelSection] },
                    { id: 'p4', type: 'thankyou', name: 'شكراً لك', sections: [{ ...MOCK_SECTION_TEMPLATES['generic'], id: 's4', blocks: [] } as FunnelSection] }
                ]
            };
            setFunnel(mock);
            setActivePageId('p1');
        } else if (funnel && !activePageId) {
            setActivePageId(funnel.pages[0].id);
        }

        // Handle ESC key for Preview Mode
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsPreviewMode(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);

    }, [funnel, activePageId]);

    // --- TIMER LOGIC ---
    // useEffect(() => {
    //     // const timer = setInterval(() => setTime(Date.now()), 1000);
    //     // return () => clearInterval(timer);
    // }, []);

    const [now, setTime] = useState(Date.now());

    const activePage = funnel?.pages?.find(p => p.id === activePageId) || funnel?.pages?.[0];

    // --- ACTIONS ---

    const handleDrop = (e: React.DragEvent, targetSectionId?: string, targetRowId?: string, targetColumnId?: string) => {
        e.preventDefault();
        e.stopPropagation();

        const type = e.dataTransfer.getData('dragType');
        if (!funnel || !activePage) return;

        const newId = generateId();
        let updatedPages = [...funnel.pages];
        const isSavedItem = type === 'saved_item';
        const itemData = isSavedItem ? JSON.parse(e.dataTransfer.getData('savedItemData')) : null;

        // 1. Drop Section on Main Canvas
        if ((MOCK_SECTION_TEMPLATES[type] || (isSavedItem && itemData.type === 'section')) && !targetSectionId) {
            const newSection = isSavedItem ? { ...itemData.data, id: newId } : { ...MOCK_SECTION_TEMPLATES[type], id: newId, rows: [] };
            if (!newSection.rows) newSection.rows = []; // Ensure rows exist

            updatedPages = updatedPages.map(p => {
                if (p.id === activePageId) {
                    return { ...p, sections: [...p.sections, newSection] };
                }
                return p;
            });
            setFunnel({ ...funnel, pages: updatedPages });
            setSelectedSectionId(newId);
            return;
        }

        // 1.5 Multi-Column Layouts Smart Drop
        if (['row', '2_columns', '3_columns', '4_columns'].includes(type)) {
            let colCount = 1;
            if (type === '2_columns') colCount = 2;
            if (type === '3_columns') colCount = 3;
            if (type === '4_columns') colCount = 4;

            const newCols = Array.from({ length: colCount }).map(() => ({ id: generateId(), blocks: [], style: {} }));
            const newRow: FunnelRow = {
                id: generateId(),
                type: 'row',
                columns: newCols,
                style: { columnGap: '20px' }
            };

            // C. Drop into specific Column (NESTED LAYOUT)
            if (targetColumnId) {
                const newBlock: FunnelBlock = {
                    id: generateId(),
                    type: 'nested_group',
                    content: {},
                    rows: [newRow]
                };

                updatedPages = updatedPages.map(p => {
                    if (p.id !== activePageId) return p;
                    return {
                        ...p,
                        sections: p.sections.map(s => ({
                            ...s,
                            rows: updateColumnRecursive(s.rows || [], targetColumnId, (col) => ({
                                ...col,
                                blocks: [...col.blocks, newBlock]
                            }))
                        }))
                    };
                });
                setFunnel({ ...funnel, pages: updatedPages });
                return;
            }

            // A. Drop into specific Section
            if (targetSectionId) {
                updatedPages = updatedPages.map(p => {
                    if (p.id !== activePageId) return p;
                    return {
                        ...p,
                        sections: p.sections.map(s => {
                            if (s.id === targetSectionId) {
                                return { ...s, rows: [...(s.rows || []), newRow] };
                            }
                            return s;
                        })
                    };
                });
                setFunnel({ ...funnel, pages: updatedPages });
                return;
            }

            // B. Drop on Canvas (Create Wrapper Section)
            const newSection = { ...MOCK_SECTION_TEMPLATES['generic'], id: newId, rows: [newRow] } as FunnelSection;
            updatedPages = updatedPages.map(p => {
                if (p.id === activePageId) {
                    return { ...p, sections: [...p.sections, newSection] };
                }
                return p;
            });
            setFunnel({ ...funnel, pages: updatedPages });
            setSelectedSectionId(newId);
            return;
        }

        // 2. Drop Element
        if ((MOCK_BLOCK_TEMPLATES[type] || (isSavedItem && itemData.type === 'block'))) {
            const newBlock = isSavedItem ? { ...itemData.data, id: newId } : { ...MOCK_BLOCK_TEMPLATES[type], id: newId };

            updatedPages = updatedPages.map(p => {
                if (p.id !== activePageId) return p;

                return {
                    ...p,
                    sections: p.sections.map(s => {
                        // A. Drop into Column (Add Block)
                        if (targetColumnId) {
                            return {
                                ...s,
                                rows: updateColumnRecursive(s.rows || [], targetColumnId, (col) => ({
                                    ...col,
                                    blocks: [...col.blocks, newBlock]
                                }))
                            };
                        }

                        // B. Drop into Row (Add Column)
                        if (targetRowId) {
                            if (!s.rows) return s;
                            return {
                                ...s,
                                rows: updateRowRecursive(s.rows, targetRowId, (row) => ({
                                    ...row,
                                    columns: [...row.columns, { id: generateId(), blocks: [newBlock], style: {} }]
                                }))
                            };
                        }

                        // C. Drop into Section
                        if (s.id === targetSectionId) {
                            const newCol = { id: generateId(), blocks: [newBlock], style: {} };
                            const newRow: FunnelRow = { id: generateId(), type: 'row', columns: [newCol], style: {} };
                            return { ...s, rows: [...(s.rows || []), newRow] };
                        }
                        return s;
                    })
                };
            });
            setFunnel({ ...funnel, pages: updatedPages });
            setSelectedBlockId(newId);
            return;
        }
    };

    const handleSaveToLibrary = () => {
        if (!selectedSectionId) return;

        let itemToSave: SavedBlock['data'];
        let type: SavedBlock['type'];

        // Find the selected item
        const section = activePage?.sections.find(s => s.id === selectedSectionId);
        if (!section) return;

        if (selectedBlockId) {
            const block = section.blocks?.find(b => b.id === selectedBlockId);
            if (!block) return;
            itemToSave = block;
            type = 'block';
        } else {
            itemToSave = section;
            type = 'section';
        }

        const name = prompt('أدخل اسماً لهذا العنصر لحفظه في المكتبة:', selectedBlockId ? 'عنصر مخصص' : 'قسم مخصص');
        if (!name) return;

        const savedItem: SavedBlock = {
            id: generateId(),
            name,
            type,
            data: itemToSave,
            createdAt: new Date().toISOString()
        };

        try {
            saveToLibrary(savedItem);
            alert('تم الحفظ في المكتبة بنجاح!');
        } catch (e) {
            console.error(e);
            alert('حدث خطأ أثناء الحفظ.');
        }
    };

    const handleDelete = () => {
        if (!funnel) return;

        if (selectedBlockId) {
            const updatedPages = funnel.pages.map(p => ({
                ...p,
                sections: p.sections.map(s => {
                    // Legacy Blocks
                    const legacyBlocks = s.blocks?.filter(b => b.id !== selectedBlockId) || [];

                    // Nested Logic
                    const updatedRows = s.rows?.map(r => ({
                        ...r,
                        columns: r.columns.map(c => ({
                            ...c,
                            blocks: c.blocks.filter(b => b.id !== selectedBlockId)
                        }))
                    })) || [];

                    return { ...s, blocks: legacyBlocks, rows: updatedRows };
                })
            }));
            setFunnel({ ...funnel, pages: updatedPages });
            setSelectedBlockId(null);
        } else if (selectedColumnId) {
            // Delete Column (and remove from row)
            const updatedPages = funnel.pages.map(p => ({
                ...p,
                sections: p.sections.map(s => {
                    const updatedRows = s.rows?.map(r => ({
                        ...r,
                        columns: r.columns.filter(c => c.id !== selectedColumnId)
                    })) || [];
                    return { ...s, rows: updatedRows };
                })
            }));
            setFunnel({ ...funnel, pages: updatedPages });
            setSelectedColumnId(null);
        } else if (selectedRowId) {
            // Delete Row
            const updatedPages = funnel.pages.map(p => ({
                ...p,
                sections: p.sections.map(s => {
                    const updatedRows = s.rows?.filter(r => r.id !== selectedRowId) || [];
                    return { ...s, rows: updatedRows };
                })
            }));
            setFunnel({ ...funnel, pages: updatedPages });
            setSelectedRowId(null);
        } else if (selectedSectionId) {
            // Delete Section
            if (confirm('حذف القسم؟')) {
                const updatedPages = funnel.pages.map(p => ({
                    ...p,
                    sections: p.sections.filter(s => s.id !== selectedSectionId)
                }));
                setFunnel({ ...funnel, pages: updatedPages });
                setSelectedSectionId(null);
            }
        }
    };

    const updateContent = (path: string | Record<string, any>, value?: any) => {
        if (!funnel) return;
        const updates = typeof path === 'string' ? { [path]: value } : path;

        const applyUpdates = (obj: any) => {
            let newObj = { ...obj };
            Object.entries(updates).forEach(([key, val]) => {
                const keys = key.split('.');
                if (keys.length === 2) {
                    // Handle nested style/content updates (e.g. style.backgroundColor)
                    if (!newObj[keys[0]]) newObj[keys[0]] = {};
                    newObj[keys[0]] = { ...newObj[keys[0]], [keys[1]]: val };
                } else {
                    newObj[key] = val;
                }
            });
            return newObj;
        };

        const updatedPages = funnel.pages.map(p => ({
            ...p,
            sections: p.sections.map(s => {
                // Update Selected Entity
                if (selectedBlockId) {
                    // Check legacy blocks
                    let blockFound = false;
                    const updatedLegacyBlocks = s.blocks?.map(b => {
                        if (b.id === selectedBlockId) { blockFound = true; return applyUpdates(b); }
                        return b;
                    });

                    if (blockFound) return { ...s, blocks: updatedLegacyBlocks };

                    // Check Nested Recursive
                    if (s.rows) {
                        const updatedRows = updateBlockInRowsRecursive(s.rows, selectedBlockId, applyUpdates);
                        return { ...s, rows: updatedRows };
                    }
                    return s;
                }

                if (selectedColumnId && s.rows) {
                    const updatedRows = updateColumnRecursive(s.rows, selectedColumnId, applyUpdates);
                    return { ...s, rows: updatedRows };
                }

                if (selectedRowId && s.rows) {
                    const updatedRows = updateRowRecursive(s.rows, selectedRowId, applyUpdates);
                    return { ...s, rows: updatedRows };
                }

                if (s.id === selectedSectionId && !selectedBlockId && !selectedRowId && !selectedColumnId) {
                    return applyUpdates(s);
                }

                return s;
            })
        }));
        setFunnel({ ...funnel, pages: updatedPages });
    };

    // ... (rest of methods)







    // --- PROPS PANEL ---


    const handleSave = async (isAuto = false) => {
        if (!funnel) return;
        setIsSaving(true);
        try {
            if (!isAuto) {
                saveHistorySnapshot(funnel, 'save', 'Yaseen (User)');
                setSaveTrigger(prev => prev + 1);
                onSave(funnel);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsSaving(false);
        }
    };

    const handlePublishAction = () => {
        if (!funnel) return;
        saveHistorySnapshot(funnel, 'publish', 'Yaseen (User)');
        setSaveTrigger(prev => prev + 1);
        onPublish();
    };

    const handleRestoreVersion = (snapshot: FunnelData) => {
        // Deep clone to ensure reactivity
        setFunnel(JSON.parse(JSON.stringify(snapshot)));
        setActivePageId(snapshot.pages[0].id); // Reset view
        alert('تم استعادة النسخة بنجاح.');
    };





    const renderSidebar = () => (
        <div className="w-[300px] bg-white border-r border-gray-200 flex flex-col h-full dark:bg-gray-800 dark:border-gray-700 overflow-hidden shrink-0 z-20">
            <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <button
                    onClick={() => setActiveSidebarTab('elements')}
                    className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeSidebarTab === 'elements' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}
                >
                    العناصر
                </button>
                <button
                    onClick={() => setActiveSidebarTab('blocks')}
                    className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeSidebarTab === 'blocks' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}
                >
                    البلوكات
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {activeSidebarTab === 'blocks' ? (
                    <div className="space-y-4">
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setIsLibraryExpanded(!isLibraryExpanded)}
                                className="w-full flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 transition-colors border-b border-gray-200"
                            >
                                <Book size={16} className="text-violet-600" />
                                <span className="text-sm font-bold flex-1 text-right">مكتبتي</span>
                                <ChevronDown size={14} className={`text-gray-400 transition-transform ${isLibraryExpanded ? 'rotate-180' : ''}`} />
                            </button>

                            {isLibraryExpanded && (
                                <SavedBlocksLibrary
                                    onDragStart={(e, item) => {
                                        e.dataTransfer.setData('dragType', 'saved_item');
                                        e.dataTransfer.setData('savedItemData', JSON.stringify(item));
                                    }}
                                />
                            )}

                        </div>

                        {/* Subscription Forms */}
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setIsFormsExpanded(!isFormsExpanded)}
                                className="w-full flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 transition-colors border-b border-gray-200"
                            >
                                <Mail size={16} className="text-violet-600" />
                                <span className="text-sm font-bold flex-1 text-right">نماذج الاشتراك</span>
                                <ChevronDown size={14} className={`text-gray-400 transition-transform ${isFormsExpanded ? 'rotate-180' : ''}`} />
                            </button>

                            {isFormsExpanded && (
                                <div className="p-3 space-y-3">
                                    {[
                                        {
                                            id: 'form_simple',
                                            name: 'نموذج بسيط',
                                            type: 'section',
                                            data: {
                                                type: 'generic',
                                                style: { paddingY: '40px', backgroundColor: '#f9fafb', borderRadius: '8px' },
                                                blocks: [
                                                    { id: 'h1', type: 'headline', content: { text: 'اشترك في قائمتنا البريدية', align: 'center' }, style: { fontSize: '24px', marginBottom: '20px' } },
                                                    { id: 'inp1', type: 'input', content: { placeholder: 'بريدك الإلكتروني', inputType: 'email', required: true }, style: { marginBottom: '10px' } },
                                                    { id: 'btn1', type: 'button', content: { text: 'اشترك الآن', width: 'full', align: 'center' }, style: { backgroundColor: '#7c3aed', color: '#fff' } }
                                                ]
                                            }
                                        },
                                        {
                                            id: 'form_benefit',
                                            name: 'نموذج بميزة',
                                            type: 'section',
                                            data: {
                                                type: 'generic',
                                                style: { paddingY: '40px', backgroundColor: '#eef2ff', borderRadius: '8px', border: '1px solid #e0e7ff' },
                                                blocks: [
                                                    { id: 'h2', type: 'headline', content: { text: 'احصل على الدليل المجاني', align: 'center' }, style: { color: '#4338ca', fontSize: '24px' } },
                                                    { id: 'p2', type: 'paragraph', content: { text: 'انضم إلينا واحصل على نسختك فوراً.', align: 'center' }, style: { color: '#6366f1', marginBottom: '20px' } },
                                                    { id: 'inp2', type: 'input', content: { placeholder: 'أدخل بريدك الإلكتروني', inputType: 'email' }, style: { marginBottom: '10px' } },
                                                    { id: 'btn2', type: 'button', content: { text: 'تحميل مجاني', width: 'full' }, style: { backgroundColor: '#4f46e5', color: '#fff' } }
                                                ]
                                            }
                                        },
                                        {
                                            id: 'form_discount',
                                            name: 'نموذج خصم',
                                            type: 'section',
                                            data: {
                                                type: 'generic',
                                                style: { paddingY: '30px', backgroundColor: '#fff', border: '2px dashed #fcd34d', borderRadius: '12px' },
                                                blocks: [
                                                    { id: 'h3', type: 'headline', content: { text: 'خصم 10% لك!', align: 'center' }, style: { color: '#d97706' } },
                                                    { id: 'inp3', type: 'input', content: { placeholder: 'سجل للحصول على الخصم', inputType: 'email' }, style: { marginBottom: '10px' } },
                                                    { id: 'btn3', type: 'button', content: { text: 'احصل على الكوبون', width: 'full' }, style: { backgroundColor: '#d97706', color: '#fff' } }
                                                ]
                                            }
                                        }
                                    ].map((item) => (
                                        <div
                                            key={item.id}
                                            draggable
                                            onDragStart={(e) => {
                                                e.dataTransfer.setData('dragType', 'saved_item');
                                                e.dataTransfer.setData('savedItemData', JSON.stringify(item));
                                            }}
                                            className="group relative bg-white border border-gray-200 rounded-lg p-3 cursor-grab hover:border-violet-500 hover:shadow-md transition-all flex items-center gap-3"
                                        >
                                            <div className="p-2 rounded-md bg-green-50 text-green-600">
                                                <Mail size={16} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-gray-800">{item.name}</h4>
                                                <span className="text-[10px] text-gray-400 block">نموذج جاهز</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Features Blocks */}
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setIsFeaturesExpanded(!isFeaturesExpanded)}
                                className="w-full flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 transition-colors border-b border-gray-200"
                            >
                                <Zap size={16} className="text-violet-600" />
                                <span className="text-sm font-bold flex-1 text-right">المميزات</span>
                                <ChevronDown size={14} className={`text-gray-400 transition-transform ${isFeaturesExpanded ? 'rotate-180' : ''}`} />
                            </button>

                            {isFeaturesExpanded && (
                                <div className="p-3 space-y-3">
                                    {[
                                        {
                                            id: 'feat_simple',
                                            name: 'مميزات 3 أعمدة',
                                            type: 'section',
                                            data: {
                                                type: 'features',
                                                style: { paddingY: '40px', backgroundColor: '#fff' },
                                                content: {
                                                    items: [
                                                        { title: 'سرعة فائقة', description: 'أداء عالي وسرعة استجابة', icon: 'Zap' },
                                                        { title: 'حماية كاملة', description: 'تشفير بياناتك بأمان', icon: 'ShieldCheck' },
                                                        { title: 'دعم فني', description: 'فريق دعم جاهز لخدمتك', icon: 'MessageSquare' }
                                                    ]
                                                }
                                            }
                                        },
                                        {
                                            id: 'feat_dark',
                                            name: 'مميزات داكنة',
                                            type: 'section',
                                            data: {
                                                type: 'features',
                                                style: { paddingY: '60px', backgroundColor: '#1f2937', textColor: '#ffffff' },
                                                content: {
                                                    items: [
                                                        { title: 'تصميم عصري', description: 'واجهة مستخدم جذابة', icon: 'LayoutGrid' },
                                                        { title: 'متجاوب', description: 'يعمل على جميع الأجهزة', icon: 'Smartphone' },
                                                        { title: 'سهل الاستخدام', description: 'تجربة مستخدم سلسة', icon: 'MousePointerClick' }
                                                    ]
                                                }
                                            }
                                        }
                                    ].map((item) => (
                                        <div
                                            key={item.id}
                                            draggable
                                            onDragStart={(e) => {
                                                e.dataTransfer.setData('dragType', 'saved_item');
                                                e.dataTransfer.setData('savedItemData', JSON.stringify(item));
                                            }}
                                            className="group relative bg-white border border-gray-200 rounded-lg p-3 cursor-grab hover:border-violet-500 hover:shadow-md transition-all flex items-center gap-3"
                                        >
                                            <div className="p-2 rounded-md bg-yellow-50 text-yellow-600">
                                                <Zap size={16} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-gray-800">{item.name}</h4>
                                                <span className="text-[10px] text-gray-400 block">تصميم جاهز</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Payment Blocks */}
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setIsPaymentExpanded(!isPaymentExpanded)}
                                className="w-full flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 transition-colors border-b border-gray-200"
                            >
                                <CreditCard size={16} className="text-violet-600" />
                                <span className="text-sm font-bold flex-1 text-right">نماذج الدفع</span>
                                <ChevronDown size={14} className={`text-gray-400 transition-transform ${isPaymentExpanded ? 'rotate-180' : ''}`} />
                            </button>

                            {isPaymentExpanded && (
                                <div className="p-3 space-y-3">
                                    {[
                                        {
                                            id: 'pay_simple',
                                            name: 'نموذج دفع بسيط',
                                            type: 'section',
                                            data: {
                                                type: 'checkout_form',
                                                style: { paddingY: '40px', backgroundColor: '#fff' },
                                                content: { headline: 'إتمام الطلب', buttonText: 'ادفع الآن', price: 49, currency: '$' }
                                            }
                                        },
                                        {
                                            id: 'pay_highlight',
                                            name: 'نموذج مميز',
                                            type: 'section',
                                            data: {
                                                type: 'checkout_form',
                                                style: { paddingY: '50px', backgroundColor: '#f0fdf4', border: '2px dashed #22c55e', borderRadius: '16px' },
                                                content: { headline: 'عرض خاص لفترة محدودة', buttonText: 'احصل عليه فوراً', price: 99, currency: '$' }
                                            }
                                        }
                                    ].map((item) => (
                                        <div
                                            key={item.id}
                                            draggable
                                            onDragStart={(e) => {
                                                e.dataTransfer.setData('dragType', 'saved_item');
                                                e.dataTransfer.setData('savedItemData', JSON.stringify(item));
                                            }}
                                            className="group relative bg-white border border-gray-200 rounded-lg p-3 cursor-grab hover:border-violet-500 hover:shadow-md transition-all flex items-center gap-3"
                                        >
                                            <div className="p-2 rounded-md bg-blue-50 text-blue-600">
                                                <CreditCard size={16} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-gray-800">{item.name}</h4>
                                                <span className="text-[10px] text-gray-400 block">تصميم جاهز</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                ) : (
                    <>
                        {/* Column Layouts */}
                        <div>
                            <h4 className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <LayoutGrid size={14} /> أقسام وعواميد (Column Layout)
                            </h4>
                            <div className="grid grid-cols-1 gap-2">
                                <DraggableItem type="generic" label="قسم (Section)" icon={<Box size={16} />} isSection />
                                <div className="space-y-1">
                                    {/* Primary Row Draggable */}
                                    <DraggableItem type="row" label="صف أساسي (Row)" icon={<Columns size={16} />} isSection />

                                    {/* Compact Presets */}
                                    <div className="grid grid-cols-3 gap-1 pt-1 border-t border-gray-100">
                                        {/* Custom Compact Draggable Item for Presets */}
                                        {[
                                            { type: '2_columns', label: '2 صفوف', cols: 2 },
                                            { type: '3_columns', label: '3 صفوف', cols: 3 },
                                            { type: '4_columns', label: '4 صفوف', cols: 4 },
                                        ].map(p => (
                                            <div
                                                key={p.type}
                                                draggable
                                                onDragStart={(e) => {
                                                    e.dataTransfer.setData('dragType', p.type);
                                                }}
                                                className="flex flex-col items-center justify-center p-2 bg-gray-50 border border-gray-100 hover:border-violet-500 hover:bg-violet-50 rounded cursor-grab transition-all group"
                                                title={`إدراج صف مكون من ${p.cols} أعمدة`}
                                            >
                                                <div className="flex gap-0.5 mb-1">
                                                    {Array.from({ length: p.cols }).map((_, i) => (
                                                        <div key={i} className="w-1.5 h-3 bg-gray-400 rounded-[1px] group-hover:bg-violet-500"></div>
                                                    ))}
                                                </div>
                                                <span className="text-[9px] text-gray-500 font-bold whitespace-nowrap">{p.cols} صفوف</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Blocks */}
                        <div>
                            <h4 className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Box size={14} /> العناصر (داخل الأقسام)
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                                <DraggableItem type="text" label="نص" icon={<Type size={16} />} />
                                <DraggableItem type="paragraph" label="فقرة" icon={<FileText size={16} />} />
                                <DraggableItem type="headline" label="عنوان" icon={<Type size={20} />} />
                                <DraggableItem type="button" label="زر" icon={<MousePointerClick size={16} />} />
                                <DraggableItem type="image" label="صورة" icon={<ImageIcon size={16} />} />
                                <DraggableItem type="video" label="فيديو" icon={<Video size={16} />} />
                                <DraggableItem type="divider" label="فاصل" icon={<Minus size={16} />} />
                                <DraggableItem type="spacer" label="مسافة" icon={<Move size={16} />} />
                                <DraggableItem type="icon" label="أيقونة" icon={<Sparkles size={16} />} />
                            </div>
                        </div>

                        {/* Design Elements */}
                        <div>
                            <h4 className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-3 mt-4 flex items-center gap-2">
                                <Paintbrush size={14} /> التصميم
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                                <DraggableItem type="pricing-table" label="جدول أسعار" icon={<CreditCard size={16} />} />
                                <DraggableItem type="testimonial" label="آراء عملاء" icon={<MessageSquare size={16} />} />
                                <DraggableItem type="feature-block" label="ميزة (Icon)" icon={<Zap size={16} />} />
                                <DraggableItem type="accordion" label="أكورديون FAQ" icon={<List size={16} />} />
                                <DraggableItem type="tabs" label="تبويبات" icon={<Columns size={16} />} />
                                <DraggableItem type="quote" label="اقتباس" icon={<Quote size={16} />} />
                                <DraggableItem type="guarantee" label="صندوق ضمان" icon={<ShieldCheck size={16} />} />
                            </div>
                        </div>

                        {/* Marketing & Interactive */}
                        <div>
                            <h4 className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-3 mt-4 flex items-center gap-2">
                                <TrendingUp size={14} /> التسويق
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                                <DraggableItem type="countdown" label="عداد تنازلي" icon={<Timer size={16} />} />
                                <DraggableItem type="progress-bar" label="شريط تقدم" icon={<Percent size={16} />} />
                                <DraggableItem type="order-bump" label="Order Bump" icon={<ShoppingBag size={16} />} />
                                <DraggableItem type="upsell-block" label="Upsell Block" icon={<Award size={16} />} />
                                <DraggableItem type="order-summary" label="ملخص الطلب" icon={<List size={16} />} />
                            </div>
                        </div>

                        {/* Forms & Media */}
                        <div>
                            <h4 className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-3 mt-4 flex items-center gap-2">
                                <FormInput size={14} /> نماذج وميديا
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                                <DraggableItem type="input" label="نص قصير" icon={<FormInput size={16} />} />
                                <DraggableItem type="textarea" label="نص طويل" icon={<List size={16} />} />
                                <DraggableItem type="select" label="قائمة منسدلة" icon={<ChevronDown size={16} />} />
                                <DraggableItem type="checkbox" label="مربع اختيار" icon={<CheckCircle size={16} />} />
                                <DraggableItem type="multi-step-form" label="نموذج متعدد" icon={<Grid size={16} />} />
                                <DraggableItem type="map" label="خريطة" icon={<MapPin size={16} />} />
                                <DraggableItem type="html-embed" label="كود HTML" icon={<Code size={16} />} />
                                <DraggableItem type="file" label="ملف تحميل" icon={<FileText size={16} />} />
                            </div>
                        </div>


                    </>
                )
                }
            </div >
        </div >
    );



    const renderProperties = () => {
        if (!selectedSectionId && !selectedBlockId && !selectedRowId) return <div className="p-8 text-center text-gray-400">اختر عنصراً لتعديله</div>;

        // 1. Find Active Item
        let activeItem: any = null;
        let itemType = '';
        let headerTitle = '';

        const activePage = funnel?.pages.find(p => p.id === activePageId);
        const activeSection = activePage?.sections.find(s => s.id === selectedSectionId);

        if (selectedBlockId) {
            headerTitle = 'تعديل العنصر';
            // Search in blocks (legacy)
            activeItem = activeSection?.blocks?.find(b => b.id === selectedBlockId);

            // Search in rows (nested)
            if (!activeItem && activeSection?.rows) {
                for (const row of activeSection.rows) {
                    for (const col of row.columns) {
                        const found = col.blocks.find(b => b.id === selectedBlockId);
                        if (found) {
                            activeItem = found;
                            break;
                        }
                    }
                    if (activeItem) break;
                }
            }
        } else if (selectedColumnId) {
            headerTitle = 'تعديل العمود';
            if (activeSection?.rows) {
                for (const row of activeSection.rows) {
                    const col = row.columns.find(c => c.id === selectedColumnId);
                    if (col) {
                        activeItem = col;
                        // Inject type for schema lookup
                        activeItem.type = 'column';
                        break;
                    }
                }
            }
        } else if (selectedRowId) {
            headerTitle = 'تعديل الصف';
            activeItem = activeSection?.rows?.find(r => r.id === selectedRowId);
        } else if (selectedSectionId) {
            headerTitle = 'تعديل القسم';
            activeItem = activeSection;
        }

        if (!activeItem) return <div className="p-4">Item not found</div>;

        // 2. Determine Schema
        let schema = BLOCK_SCHEMAS[activeItem.type];

        // Fallback for sections (e.g. 'hero' -> 'section')
        if (!schema && activeSection?.id === activeItem.id) {
            schema = BLOCK_SCHEMAS['section'];
        }

        if (!schema) {
            return <div className="text-gray-400 text-xs text-center border p-2 rounded">No specific controls for this block type yet. ({activeItem.type})</div>;
        }

        // 3. Group Fields
        const getGroup = (field: any) => field.group || (field.section === 'style' ? 'التصميم' : field.section === 'action' ? 'الإجراء' : 'المحتوى');

        const groups: Record<string, any[]> = {};
        const orderedGroups: string[] = [];

        schema.forEach(field => {
            const groupName = getGroup(field);
            if (!groups[groupName]) {
                groups[groupName] = [];
                orderedGroups.push(groupName);
            }
            groups[groupName].push(field);
        });

        const handleRowColumnsUpdate = (count: number) => {
            if (activeItem.type !== 'row' || !activeItem.columns) return;
            const currentCols = activeItem.columns;

            if (count > currentCols.length) {
                const added = Array.from({ length: count - currentCols.length }).map(() => ({ id: generateId(), blocks: [], style: {} }));
                updateContent('columns', [...currentCols, ...added]);
            } else if (count < currentCols.length) {
                if (confirm('تقليل عدد الأعمدة سيؤدي لحذف المحتوى الموجود في الأعمدة المحذوفة. هل أنت متأكد؟')) {
                    updateContent('columns', currentCols.slice(0, count));
                }
            }
        };

        const renderField = (field: any) => {
            // FIX: Robust Path Resolution
            const updatePath = (() => {
                if (field.key.includes('.')) return field.key;
                // Exception for explicit top-level properties
                if (activeItem.type === 'row' && field.key === 'columns') return field.key;
                // Default to content for generic properties in Blocks/Sections
                return `content.${field.key}`;
            })();

            let value = activeItem.content?.[field.key];

            if (field.key.startsWith('style.')) {
                const styleKey = field.key.split('.')[1];
                value = activeItem.style?.[styleKey];
            }

            // Direct property access / Fallback
            if (value === undefined && activeItem[field.key] !== undefined) {
                value = activeItem[field.key];
                if (field.key === 'columns' && Array.isArray(value)) {
                    value = value.length.toString();
                }
            }
            // Fallback for content read if schema key didn't have prefix but storage does
            if (value === undefined && !field.key.includes('.')) {
                value = activeItem.content?.[field.key];
            }

            return (
                <div key={field.key} className="mb-4">
                    <div className="flex justify-between mb-1">
                        <label className="block text-xs font-bold text-gray-500 capitalize">{field.label}</label>
                    </div>

                    {field.type === 'text' && (
                        <DebouncedInput
                            type="text"
                            value={value || ''}
                            onChange={(val: string) => updateContent(updatePath, val)}
                            className="w-full p-2 border rounded dark:bg-gray-700 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                            placeholder={field.placeholder}
                        />
                    )}

                    {field.type === 'number' && (
                        <input
                            type="number"
                            value={value || ''}
                            onChange={(e) => updateContent(updatePath, Number(e.target.value))}
                            className="w-full p-2 border rounded dark:bg-gray-700 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                        />
                    )}

                    {field.type === 'textarea' && (
                        <textarea
                            value={value || ''}
                            onChange={(e) => updateContent(updatePath, e.target.value)}
                            className="w-full h-24 p-2 border rounded dark:bg-gray-700 text-sm focus:ring-2 focus:ring-violet-500 outline-none resize-y"
                        />
                    )}

                    {field.type === 'select' && (
                        <select
                            value={value || ''}
                            onChange={(e) => {
                                if (activeItem.type === 'row' && field.key === 'columns') {
                                    handleRowColumnsUpdate(parseInt(e.target.value));
                                } else {
                                    updateContent(updatePath, e.target.value);
                                }
                            }}
                            className="w-full p-2 border rounded dark:bg-gray-700 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                        >
                            {field.options?.map((opt: string) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    )}

                    {(field.type === 'boolean' || field.type === 'toggle') && (
                        <div className="flex items-center gap-2">
                            <div
                                onClick={() => updateContent(updatePath, !value)}
                                className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${value ? 'bg-violet-600' : 'bg-gray-300'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${value ? 'left-5' : 'left-1'}`}></div>
                            </div>
                            <span className="text-sm">{value ? 'Yes' : 'No'}</span>
                        </div>
                    )}

                    {field.type === 'range' && (
                        <div className="flex items-center gap-3">
                            <input
                                type="range"
                                min={field.min || 0}
                                max={field.max || 100}
                                value={parseInt(String(value).replace(/[^0-9]/g, '')) || 0}
                                onChange={(e) => updateContent(updatePath, e.target.value + (field.unit || ''))}
                                className="flex-1 accent-violet-600"
                            />
                            <span className="text-xs font-mono w-12 text-center bg-gray-100 rounded px-1 py-0.5">
                                {value || '0'}{field.unit}
                            </span>
                        </div>
                    )}

                    {field.type === 'color' && (() => {
                        const currentColor = value || '#000000';
                        return (
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded border shadow-sm relative overflow-hidden">
                                    <input
                                        type="color"
                                        value={currentColor}
                                        onChange={(e) => updateContent(updatePath, e.target.value)}
                                        className="absolute inset-0 w-[150%] h-[150%] top-[-25%] left-[-25%] cursor-pointer p-0 border-0"
                                    />
                                </div>
                                <span className="text-xs text-gray-500 uppercase font-mono">{currentColor}</span>
                                <button
                                    onClick={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setActiveColorPicker({ key: updatePath, anchorRect: { top: rect.top, left: rect.left, bottom: rect.bottom, right: rect.right } });
                                    }}
                                    className="text-xs text-violet-600 bg-violet-50 px-2 py-1 rounded hover:bg-violet-100 transition-colors"
                                >
                                    Picker
                                </button>
                            </div>
                        );
                    })()}

                    {field.type === 'spacing' && (
                        <SpacingControl
                            padding={activeItem.style?.padding as string}
                            margin={activeItem.style?.margin as string}
                            onChange={(key, val) => updateContent(key, val)}
                        />
                    )}

                    {field.type === 'shadow' && (
                        <ShadowControl
                            value={value as string}
                            onChange={(val) => updateContent(updatePath, val)}
                        />
                    )}

                    {field.type === 'image' && (
                        <ImageUploadControl
                            value={value || ''}
                            onChange={(url) => updateContent(updatePath, url)}
                            label="رفع صورة مصغرة"
                        />
                    )}

                    {field.type === 'marketing-tags' && (
                        <MarketingTagsPicker
                            value={value || []}
                            onChange={(tags) => updateContent(updatePath, tags)}
                        />
                    )}
                </div>
            );
        };

        return (
            <div className="p-4 space-y-4">
                <div className="flex justify-between items-center border-b pb-2 mb-4">
                    <h3 className="font-bold">{headerTitle}</h3>
                    <div className="flex gap-1">
                        <button onClick={handleSaveToLibrary} className="text-violet-600 hover:bg-violet-50 p-1 rounded transition-colors" title="حفظ في المكتبة">
                            <Save size={16} />
                        </button>
                        <button onClick={handleDelete} className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors" title="حذف">
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    {orderedGroups.map(groupName => (
                        <details key={groupName} className="group border border-gray-200 rounded-lg bg-white overflow-hidden" open>
                            <summary className="bg-gray-50 p-3 text-sm font-bold flex items-center justify-between cursor-pointer select-none ring-inset focus:ring-2 focus:ring-violet-500 outline-none">
                                <span className="flex items-center gap-2">
                                    <Settings size={16} /> {groupName}
                                </span>
                                <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
                            </summary>
                            <div className="p-4 border-t border-gray-100">
                                {groups[groupName].map(renderField)}
                            </div>
                        </details>
                    ))}
                </div>

                {/* Fallback for JSON Edit */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                    <details>
                        <summary className="text-xs font-bold text-gray-400 mb-1 cursor-pointer">Advanced JSON</summary>
                        <textarea
                            className="w-full h-20 text-[10px] font-mono p-2 bg-gray-100 rounded border mt-2"
                            disabled
                            value={JSON.stringify(activeItem, null, 2)}
                        ></textarea>
                    </details>
                </div>
            </div>
        );
    };

    // --- RENDER ---
    if (!funnel) {
        return (
            <div className="fixed inset-0 bg-gray-50 flex items-center justify-center flex-col z-100">
                <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500 font-bold">جاري تحميل القمع...</p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-white dark:bg-gray-900 z-100 flex flex-col font-[Cairo]" dir="rtl">
            {/* Mobile Rotate Overlay */}
            <div className="fixed inset-0 z-[9999] bg-slate-900/95 backdrop-blur-sm hidden portrait:flex flex-col items-center justify-center text-center p-6 lg:hidden">
                <div className="animate-pulse mb-6">
                    {/* Use Lucide 'Smartphone' or 'RotateCcw' icon */}
                    <Smartphone className="w-16 h-16 text-violet-500 animate-phone-rotate" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">يرجى تدوير هاتفك</h2>
                <p className="text-slate-300 max-w-xs">
                    للحصول على أفضل تجربة لبناء الأقماع، يرجى استخدام الوضع الأفقي.
                </p>
            </div>

            {/* Header */}
            <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 z-50 shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700"><ArrowRightIcon size={20} /></button>
                    <span className="font-bold text-lg hidden sm:block">{funnel?.name}</span>
                    <div className="h-6 w-px bg-gray-200 mx-2 hidden sm:block"></div>

                    {/* FUNNEL STEPS NAVIGATION */}
                    <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg overflow-x-auto scrollbar-hide max-w-[400px]">
                        {funnel?.pages?.map(page => (
                            <button
                                key={page.id}
                                onClick={() => { setActivePageId(page.id); setSelectedSectionId(null); setSelectedBlockId(null); }}
                                className={`px-4 py-1.5 rounded-md text-sm font-bold whitespace-nowrap transition-all
                                    ${activePageId === page.id
                                        ? 'bg-white text-violet-600 shadow-sm dark:bg-gray-600 dark:text-violet-300'
                                        : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'}
                                `}
                            >
                                {page.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsPreviewMode(!isPreviewMode)}
                        className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all text-sm
                            ${isPreviewMode
                                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        {isPreviewMode ? <><Settings size={16} /> استئناف التحرير</> : <><Eye size={16} /> معاينة</>}
                    </button>

                    {!isPreviewMode && (
                        <>


                            <Link
                                href={`/funnels/${funnel.id}/settings`}
                                className="text-gray-600 hover:text-purple-600 hover:bg-gray-50 border border-transparent hover:border-gray-200 px-3 py-2 rounded-lg transition-all flex items-center gap-2 font-bold text-sm"
                            >
                                <Settings size={18} />
                                <span className="hidden sm:inline">الإعدادات</span>
                            </Link>

                            <button onClick={() => handleSave()} className="bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 px-4 py-2 rounded-lg font-bold flex gap-2 transition-colors">
                                <Save size={18} /> حفظ
                            </button>
                            <button onClick={handlePublishAction} className="bg-violet-600 text-white px-4 py-2 rounded-lg font-bold flex gap-2 hover:bg-violet-700 transition-colors">
                                <Monitor size={18} /> نشر
                            </button>
                        </>
                    )}
                </div>
            </header>

            {/* PREVIEW BANNER */}
            {isPreviewMode && (
                <div className="bg-blue-600 text-white text-center py-1 text-xs font-bold z-60">
                    وضع المعاينة - اضغط على ESC للخروج
                </div>
            )}

            {/* Main Workspace */}
            <div className="flex-1 flex overflow-hidden">

                {mode === 'editor' ? (
                    <>
                        {/* Editor Sidebar */}
                        {!isPreviewMode && renderSidebar()}

                        {/* Canvas */}
                        <div
                            className="flex-1 bg-[#F5F6F8] dark:bg-gray-900/50 flex flex-col relative overflow-hidden"
                            onClick={(e) => {
                                if (e.target === e.currentTarget) {
                                    setSelectedSectionId(null);
                                    setSelectedRowId(null);
                                    setSelectedColumnId(null);
                                    setSelectedBlockId(null);
                                }
                            }}
                        >

                            {/* Viewport Controls - Hide in Preview */}
                            {!isPreviewMode && (
                                <div className="h-12 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-center gap-4 shrink-0 transition-all">
                                    <button onClick={() => setViewDevice('desktop')} className={`p-2 rounded-lg ${viewDevice === 'desktop' ? 'bg-gray-100 text-violet-600' : 'text-gray-400 hover:text-gray-600'}`}><Monitor size={20} /></button>
                                    <button onClick={() => setViewDevice('tablet')} className={`p-2 rounded-lg ${viewDevice === 'tablet' ? 'bg-gray-100 text-violet-600' : 'text-gray-400 hover:text-gray-600'}`}><Tablet size={20} /></button>
                                    <button onClick={() => setViewDevice('mobile')} className={`p-2 rounded-lg ${viewDevice === 'mobile' ? 'bg-gray-100 text-violet-600' : 'text-gray-400 hover:text-gray-600'}`}><Smartphone size={20} /></button>
                                    <div className="w-px h-6 bg-gray-200 mx-2"></div>
                                    <div className="text-xs text-gray-400 font-mono">
                                        {viewDevice === 'desktop' ? '1280px' : viewDevice === 'tablet' ? '768px' : '375px'}
                                    </div>
                                </div>
                            )}

                            {/* Floating Toolbar Logic - Hybrid Hover + Sticky */}
                            {(() => {
                                let activeEl = null;

                                // 1. Priority to Hover (Discovery)
                                if (hoveringElement && !isPreviewMode) {
                                    activeEl = hoveringElement;
                                }

                                // 2. Fallback to Selection (Sticky)
                                if (!activeEl && !isPreviewMode) {
                                    if (selectedBlockId) activeEl = { id: selectedBlockId, type: 'block' as const };
                                    else if (selectedColumnId) activeEl = { id: selectedColumnId, type: 'column' as const };
                                    else if (selectedRowId) activeEl = { id: selectedRowId, type: 'row' as const };
                                    else if (selectedSectionId) activeEl = { id: selectedSectionId, type: 'section' as const };
                                }

                                if (activeEl) {
                                    return (
                                        <FloatingElementToolbar
                                            elementId={activeEl.id}
                                            elementType={activeEl.type}
                                            anchorElement={document.getElementById(activeEl.id)}
                                            onSettings={() => {
                                                // Select and hide toolbar
                                                if (activeEl.type === 'section') {
                                                    setSelectedSectionId(activeEl.id); setSelectedRowId(null); setSelectedColumnId(null); setSelectedBlockId(null);
                                                } else if (activeEl.type === 'row') {
                                                    setSelectedRowId(activeEl.id); setSelectedSectionId(null); setSelectedColumnId(null); setSelectedBlockId(null);
                                                } else if (activeEl.type === 'column') {
                                                    setSelectedColumnId(activeEl.id);
                                                } else if (activeEl.type === 'block') {
                                                    setSelectedBlockId(activeEl.id);
                                                }
                                                setHoveringElement(null);
                                                setActiveRightTab('properties');
                                            }}
                                            onMoveUp={() => {
                                                const pages = [...funnel.pages];
                                                const pageIndex = pages.findIndex(p => p.id === activePage.id);
                                                if (pageIndex === -1) return;
                                                const page = JSON.parse(JSON.stringify(pages[pageIndex]));

                                                const swap = (arr: any[], idx: number) => {
                                                    if (idx > 0) {
                                                        [arr[idx], arr[idx - 1]] = [arr[idx - 1], arr[idx]];
                                                    }
                                                };

                                                if (activeEl.type === 'section') {
                                                    const idx = page.sections.findIndex((s: any) => s.id === activeEl.id);
                                                    if (idx !== -1) swap(page.sections, idx);
                                                } else if (activeEl.type === 'row') {
                                                    page.sections.forEach((s: any) => {
                                                        const idx = s.rows?.findIndex((r: any) => r.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) swap(s.rows, idx);
                                                    });
                                                } else if (activeEl.type === 'column') {
                                                    page.sections.forEach((s: any) => s.rows?.forEach((r: any) => {
                                                        const idx = r.columns?.findIndex((c: any) => c.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) swap(r.columns, idx);
                                                    }));
                                                } else if (activeEl.type === 'block') {
                                                    page.sections.forEach((s: any) => s.rows?.forEach((r: any) => r.columns?.forEach((c: any) => {
                                                        const idx = c.blocks?.findIndex((b: any) => b.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) swap(c.blocks, idx);
                                                    })));
                                                }

                                                pages[pageIndex] = page;
                                                setFunnel({ ...funnel, pages });
                                            }}
                                            onMoveDown={() => {
                                                const pages = [...funnel.pages];
                                                const pageIndex = pages.findIndex(p => p.id === activePage.id);
                                                if (pageIndex === -1) return;
                                                const page = JSON.parse(JSON.stringify(pages[pageIndex]));

                                                const swap = (arr: any[], idx: number) => {
                                                    if (idx < arr.length - 1) {
                                                        [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                                                    }
                                                };

                                                if (activeEl.type === 'section') {
                                                    const idx = page.sections.findIndex((s: any) => s.id === activeEl.id);
                                                    if (idx !== -1) swap(page.sections, idx);
                                                } else if (activeEl.type === 'row') {
                                                    page.sections.forEach((s: any) => {
                                                        const idx = s.rows?.findIndex((r: any) => r.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) swap(s.rows, idx);
                                                    });
                                                } else if (activeEl.type === 'column') {
                                                    page.sections.forEach((s: any) => s.rows?.forEach((r: any) => {
                                                        const idx = r.columns?.findIndex((c: any) => c.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) swap(r.columns, idx);
                                                    }));
                                                } else if (activeEl.type === 'block') {
                                                    page.sections.forEach((s: any) => s.rows?.forEach((r: any) => r.columns?.forEach((c: any) => {
                                                        const idx = c.blocks?.findIndex((b: any) => b.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) swap(c.blocks, idx);
                                                    })));
                                                }

                                                pages[pageIndex] = page;
                                                setFunnel({ ...funnel, pages });
                                            }}
                                            canMoveUp={(() => {
                                                if (activeEl.type === 'section') {
                                                    const idx = activePage.sections.findIndex((s) => s.id === activeEl.id);
                                                    return idx > 0;
                                                }
                                                if (activeEl.type === 'row') {
                                                    for (const s of activePage.sections) {
                                                        const idx = s.rows?.findIndex((r) => r.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) return idx > 0;
                                                    }
                                                }
                                                if (activeEl.type === 'column') {
                                                    for (const s of activePage.sections) {
                                                        for (const r of s.rows || []) {
                                                            const idx = r.columns?.findIndex((c) => c.id === activeEl.id);
                                                            if (idx !== undefined && idx !== -1) return idx > 0;
                                                        }
                                                    }
                                                }
                                                if (activeEl.type === 'block') {
                                                    for (const s of activePage.sections) {
                                                        for (const r of s.rows || []) {
                                                            for (const c of r.columns || []) {
                                                                const idx = c.blocks?.findIndex((b) => b.id === activeEl.id);
                                                                if (idx !== undefined && idx !== -1) return idx > 0;
                                                            }
                                                        }
                                                    }
                                                }
                                                return false;
                                            })()}
                                            canMoveDown={(() => {
                                                if (activeEl.type === 'section') {
                                                    const idx = activePage.sections.findIndex((s) => s.id === activeEl.id);
                                                    return idx !== -1 && idx < activePage.sections.length - 1;
                                                }
                                                if (activeEl.type === 'row') {
                                                    for (const s of activePage.sections) {
                                                        const idx = s.rows?.findIndex((r) => r.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) return idx < (s.rows?.length || 0) - 1;
                                                    }
                                                }
                                                if (activeEl.type === 'column') {
                                                    for (const s of activePage.sections) {
                                                        for (const r of s.rows || []) {
                                                            const idx = r.columns?.findIndex((c) => c.id === activeEl.id);
                                                            if (idx !== undefined && idx !== -1) return idx < (r.columns?.length || 0) - 1;
                                                        }
                                                    }
                                                }
                                                if (activeEl.type === 'block') {
                                                    for (const s of activePage.sections) {
                                                        for (const r of s.rows || []) {
                                                            for (const c of r.columns || []) {
                                                                const idx = c.blocks?.findIndex((b) => b.id === activeEl.id);
                                                                if (idx !== undefined && idx !== -1) return idx < (c.blocks?.length || 0) - 1;
                                                            }
                                                        }
                                                    }
                                                }
                                                return false;
                                            })()}
                                            onDuplicate={() => {
                                                const pages = [...funnel.pages];
                                                const pageIndex = pages.findIndex(p => p.id === activePage.id);
                                                if (pageIndex === -1) return;
                                                const page = JSON.parse(JSON.stringify(pages[pageIndex]));

                                                const regenIds = (obj: any) => {
                                                    if (!obj || typeof obj !== 'object') return;
                                                    if ('id' in obj) obj.id = Math.random().toString(36).substr(2, 9);
                                                    if (obj.columns) obj.columns.forEach(regenIds);
                                                    if (obj.rows) obj.rows.forEach(regenIds);
                                                    if (obj.blocks) obj.blocks.forEach(regenIds);
                                                    // For nested groups
                                                    if (obj.type === 'nested_group' && obj.rows) obj.rows.forEach(regenIds);
                                                };

                                                const duplicate = (arr: any[], idx: number) => {
                                                    const item = JSON.parse(JSON.stringify(arr[idx]));
                                                    regenIds(item);
                                                    arr.splice(idx + 1, 0, item);
                                                };

                                                if (activeEl.type === 'section') {
                                                    const idx = page.sections.findIndex((s: any) => s.id === activeEl.id);
                                                    if (idx !== -1) {
                                                        duplicate(page.sections, idx);
                                                    }
                                                } else if (activeEl.type === 'row') {
                                                    page.sections.forEach((s: any) => {
                                                        const idx = s.rows?.findIndex((r: any) => r.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) {
                                                            duplicate(s.rows, idx);
                                                        }
                                                    });
                                                } else if (activeEl.type === 'column') {
                                                    // Duplicate column usually means adding a column next to it? 
                                                    // Or creating a clone in the same row?
                                                    // Usually columns are rigid in grid, but we can try appending.
                                                    page.sections.forEach((s: any) => s.rows?.forEach((r: any) => {
                                                        const idx = r.columns?.findIndex((c: any) => c.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) {
                                                            duplicate(r.columns, idx);
                                                        }
                                                    }));
                                                } else if (activeEl.type === 'block') {
                                                    page.sections.forEach((s: any) => s.rows?.forEach((r: any) => r.columns?.forEach((c: any) => {
                                                        const idx = c.blocks?.findIndex((b: any) => b.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) {
                                                            duplicate(c.blocks, idx);
                                                        }
                                                    })));
                                                }

                                                pages[pageIndex] = page;
                                                setFunnel({ ...funnel, pages });
                                            }}
                                            onSaveToLibrary={() => {
                                                if (activeEl.type !== 'section' && activeEl.type !== 'block') {
                                                    alert('يمكنك حفظ الأقسام والعناصر فقط في المكتبة حالياً');
                                                    return;
                                                }

                                                let itemData = null;
                                                const page = activePage;

                                                if (activeEl.type === 'section') {
                                                    itemData = page.sections.find(s => s.id === activeEl.id);
                                                } else if (activeEl.type === 'block') {
                                                    for (const s of page.sections) {
                                                        for (const r of s.rows || []) {
                                                            for (const c of r.columns || []) {
                                                                const b = c.blocks?.find(b => b.id === activeEl.id);
                                                                if (b) { itemData = b; break; }
                                                            }
                                                            if (itemData) break;
                                                        }
                                                        if (itemData) break;
                                                    }
                                                }

                                                if (itemData) {
                                                    saveToLibrary({
                                                        id: Math.random().toString(36).substr(2, 9),
                                                        name: itemData.content?.headline || itemData.content?.text || (activeEl.type === 'section' ? 'قسم محفوظ' : 'عنصر محفوظ'),
                                                        type: activeEl.type,
                                                        data: JSON.parse(JSON.stringify(itemData)),
                                                        createdAt: new Date().toISOString()
                                                    });
                                                    alert('تم حفظ العنصر في المكتبة بنجاح');
                                                } else {
                                                    alert('Could not find element to save');
                                                }
                                            }}
                                            onDelete={() => {
                                                if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) return;

                                                const pages = [...funnel.pages];
                                                const pageIndex = pages.findIndex(p => p.id === activePage.id);
                                                if (pageIndex === -1) return;
                                                const page = JSON.parse(JSON.stringify(pages[pageIndex]));

                                                const remove = (arr: any[], idx: number) => {
                                                    arr.splice(idx, 1);
                                                };

                                                if (activeEl.type === 'section') {
                                                    const idx = page.sections.findIndex((s: any) => s.id === activeEl.id);
                                                    if (idx !== -1) {
                                                        remove(page.sections, idx);
                                                        setSelectedSectionId(null);
                                                    }
                                                } else if (activeEl.type === 'row') {
                                                    page.sections.forEach((s: any) => {
                                                        const idx = s.rows?.findIndex((r: any) => r.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) {
                                                            remove(s.rows, idx);
                                                            setSelectedRowId(null);
                                                        }
                                                    });
                                                } else if (activeEl.type === 'column') {
                                                    page.sections.forEach((s: any) => s.rows?.forEach((r: any) => {
                                                        const idx = r.columns?.findIndex((c: any) => c.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) {
                                                            remove(r.columns, idx);
                                                            setSelectedColumnId(null);
                                                        }
                                                    }));
                                                } else if (activeEl.type === 'block') {
                                                    page.sections.forEach((s: any) => s.rows?.forEach((r: any) => r.columns?.forEach((c: any) => {
                                                        const idx = c.blocks?.findIndex((b: any) => b.id === activeEl.id);
                                                        if (idx !== undefined && idx !== -1) {
                                                            remove(c.blocks, idx);
                                                            setSelectedBlockId(null);
                                                        }
                                                    })));
                                                }

                                                pages[pageIndex] = page;
                                                setFunnel({ ...funnel, pages });
                                            }}
                                        />
                                    );
                                }
                                return null;
                            })()}


                            <div
                                className="flex-1 overflow-y-auto p-8 flex flex-col items-center gap-8"
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={handleDrop}
                            >
                                <ErrorBoundary fallback={
                                    <div className="flex flex-col items-center justify-center w-full h-full min-h-[400px] text-red-500 bg-white rounded-lg shadow-xl p-8">
                                        <div className="bg-red-50 p-6 rounded-lg border border-red-200 text-center max-w-md">
                                            <h3 className="font-bold mb-2 text-lg">حدث خطأ غير متوقع</h3>
                                            <p className="text-sm mb-6 text-gray-600">تعذر تحميل المحتوى. قد يكون هناك مشكلة في البيانات أو أحد العناصر.</p>
                                            <button
                                                onClick={() => window.location.reload()}
                                                className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors font-medium shadow-sm"
                                            >
                                                تحديث الصفحة
                                            </button>
                                        </div>
                                    </div>
                                }>
                                    <div className={`bg-white dark:bg-black shadow-2xl transition-all duration-300 min-h-[800px] 
                                    ${viewDevice === 'desktop' ? 'w-full max-w-[1200px]' : ''}
                                    ${viewDevice === 'tablet' ? 'w-[768px]' : ''}
                                    ${viewDevice === 'mobile' ? 'w-[375px]' : ''}
                                `}>
                                        {activePage ? (
                                            <div className="flex flex-col w-full h-full min-h-[800px]">
                                                {/* Sections Rendered Continuously (No Borders/Gaps) */}
                                                {activePage.sections?.map((section) => (
                                                    <div
                                                        key={section.id}
                                                        id={section.id} // Set ID for anchor
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedSectionId(section.id);
                                                            setSelectedBlockId(null);
                                                            setSelectedRowId(null);
                                                            setSelectedColumnId(null);
                                                            // Keep hovering state for hybrid feel
                                                            setActiveRightTab('properties');
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            if (isPreviewMode) return;
                                                            e.stopPropagation();
                                                            // If this section is already selected, don't show the hover toolbar
                                                            if (selectedSectionId === section.id) return;

                                                            if (hoverTimeoutRef.current) {
                                                                clearTimeout(hoverTimeoutRef.current);
                                                                hoverTimeoutRef.current = null;
                                                            }
                                                            setHoveringElement({ id: section.id, type: 'section' });
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            if (isPreviewMode) return;
                                                            // Delay clearing
                                                            if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                                                            hoverTimeoutRef.current = setTimeout(() => {
                                                                setHoveringElement(null);
                                                            }, 200);
                                                        }}
                                                        className={`relative group w-full transition-all
                                                        ${selectedSectionId === section.id
                                                                ? 'outline-2 outline-violet-500 z-10'
                                                                : 'hover:outline-2 hover:outline-violet-200'}
                                                    `}
                                                        style={{
                                                            backgroundColor: section.style?.backgroundColor,
                                                            color: section.style?.textColor,
                                                            padding: section.style?.padding || (section.style?.paddingY === 'sm' ? '2rem' : section.style?.paddingY === 'md' ? '4rem' : '6rem'),
                                                            margin: section.style?.margin,
                                                            textAlign: section.style?.textAlign || 'center'
                                                        }}
                                                    >
                                                        {/* Standard Content (Hero/Checkout/etc) */}
                                                        {/* --- TEMPLATE SPECIAL SECTIONS --- */}

                                                        {/* 1. HERO & PRODUCT HERO */}
                                                        {(section.type === 'hero' || section.type === 'product_hero') && (
                                                            <div className="pointer-events-none mb-6 relative">
                                                                {section.content?.headline && <h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight tracking-tight">{section.content?.headline}</h1>}
                                                                {section.content?.subheadline && <p className="opacity-80 text-xl max-w-2xl mx-auto leading-relaxed">{section.content?.subheadline}</p>}
                                                                {section.content?.buttonText && (
                                                                    <button className={`mt-8 px-8 py-4 rounded-full font-bold text-lg transition-transform hover:scale-105 shadow-xl ${section.type === 'product_hero' ? 'bg-gray-900 text-white' : 'bg-white text-violet-900'}`}>{section.content?.buttonText}</button>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* 2. CHECKOUT FORM */}
                                                        {section.type === 'checkout_form' && (
                                                            <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-lg text-gray-800 pointer-events-none mb-4 border border-gray-100 text-right">
                                                                <h3 className="font-bold border-b pb-4 mb-4 text-lg">تفاصيل الطلب</h3>
                                                                <div className="space-y-4">
                                                                    <div className="flex gap-4">
                                                                        <div className="h-10 bg-gray-50 border rounded-lg w-full"></div>
                                                                        <div className="h-10 bg-gray-50 border rounded-lg w-full"></div>
                                                                    </div>
                                                                    <div className="h-10 bg-gray-50 border rounded-lg w-full"></div>
                                                                    <div className="h-12 bg-gray-900 text-white rounded-lg w-full mt-4 flex items-center justify-center font-bold">
                                                                        {section.content?.buttonText || 'إتمام الطلب'} - {section.content?.price}$
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* 3. PRODUCT VISUALIZER (Interactive Mock) */}
                                                        {section.type === 'product_visualizer' && (
                                                            <div className="max-w-4xl mx-auto bg-white p-8 rounded-3xl shadow-xl text-gray-800 mb-8 flex flex-col md:flex-row gap-8 items-center border border-gray-100">
                                                                <div className="flex-1 relative aspect-square bg-gray-100 rounded-2xl overflow-hidden group">
                                                                    <img src="https://placehold.co/600x600/png?text=Product" className="object-cover w-full h-full mix-blend-multiply" />
                                                                    <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                                                </div>
                                                                <div className="flex-1 text-right">
                                                                    <h3 className="text-2xl font-bold mb-2">{section.content?.headline || 'اختر اللون'}</h3>
                                                                    <p className="text-gray-500 mb-6">لون، خامة، وتصميم يناسب ذوقك الرفيع.</p>
                                                                    <div className="flex gap-3 mb-8">
                                                                        {['#000000', '#D4B483', '#5B7C99', '#A84448'].map(c => (
                                                                            <div key={c} className="w-10 h-10 rounded-full cursor-pointer hover:scale-110 transition-transform shadow-sm border-2 border-white ring-2 ring-gray-100" style={{ backgroundColor: c }}></div>
                                                                        ))}
                                                                    </div>
                                                                    <div className="p-4 bg-gray-50 rounded-xl mb-4">
                                                                        <div className="flex justify-between font-bold mb-1">
                                                                            <span>السعر الإجمالي</span>
                                                                            <span>$199.00</span>
                                                                        </div>
                                                                        <div className="text-xs text-green-600">وفرت $50.00 (20%)</div>
                                                                    </div>
                                                                    <button className="w-full py-4 bg-black text-white rounded-xl font-bold hover:shadow-lg transition-all">أضف إلى السلة</button>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* 4. BOOKING CALENDAR */}
                                                        {section.type === 'booking_calendar' && (
                                                            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200 flex flex-col md:flex-row h-[400px]">
                                                                <div className="w-full md:w-1/3 bg-gray-50 p-6 border-l border-gray-200 text-right">
                                                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-4 mx-auto md:mx-0"><Clock size={24} /></div>
                                                                    <h3 className="font-bold text-gray-900 mb-1">استشارة تسويقية</h3>
                                                                    <p className="text-sm text-gray-500 mb-4">30 دقيقة • فيديو Zoom</p>
                                                                    <p className="text-xs text-gray-500 leading-relaxed">سنناقش استراتيجية النمو الخاصة بك ونحدد نقاط الضعف في حملاتك الحالية.</p>
                                                                </div>
                                                                <div className="flex-1 p-6 relative">
                                                                    <h4 className="font-bold text-gray-900 mb-4 text-center">سبتمبر 2024</h4>
                                                                    <div className="grid grid-cols-7 gap-2 text-center text-sm mb-4">
                                                                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d} className="text-gray-400 text-xs">{d}</span>)}
                                                                        {Array.from({ length: 30 }).map((_, i) => (
                                                                            <div key={i} className={`p-2 rounded-full ${i === 15 ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'}`}>{i + 1}</div>
                                                                        ))}
                                                                    </div>
                                                                    <p className="text-center text-xs text-gray-400 mt-8">المنطقة الزمنية: الرياض (GMT+3)</p>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* 5. URGENCY TIMER */}
                                                        {section.type === 'urgency_timer' && (
                                                            <div className="flex items-center justify-center gap-4 text-2xl font-mono font-bold py-2 dir-ltr">
                                                                <span className="p-3 bg-red-100/20 rounded-lg">00</span>:
                                                                <span className="p-3 bg-red-100/20 rounded-lg">14</span>:
                                                                <span className="p-3 bg-red-100/20 rounded-lg animate-pulse">59</span>
                                                            </div>
                                                        )}

                                                        {/* 6. SNEAK PEEK (PDF) */}
                                                        {section.type === 'sneak_peek' && (
                                                            <div className="max-w-4xl mx-auto h-[500px] bg-white rounded-xl shadow-2xl overflow-hidden relative border border-gray-200 group">
                                                                <div className="absolute top-0 w-full h-1 bg-violet-500 z-20"></div>
                                                                <div className="p-12 overflow-y-auto h-full opacity-50 blur-[1px] group-hover:blur-0 group-hover:opacity-100 transition-all duration-500">
                                                                    <h2 className="text-3xl font-bold mb-6 text-gray-900">الفصل الأول: البداية</h2>
                                                                    <p className="text-lg text-gray-600 leading-loose mb-6">قبل أن تبدأ في رحلة صناعة المحتوى، يجب أن تفهم لماذا تقوم بذلك. الكثير يبدأون بحماس ثم يتوقفون...</p>
                                                                    <div className="w-full h-64 bg-gray-100 rounded-xl mb-6 flex items-center justify-center text-gray-400">Image Placeholder</div>
                                                                    <p className="text-lg text-gray-600 leading-loose">السر يكمن في الاستمرارية، وليس في جودة المعدات.</p>
                                                                </div>
                                                                <div className="absolute inset-0 bg-linear-to-t from-white via-transparent to-transparent z-10 flex items-end justify-center pb-12 pointer-events-none">
                                                                    <div className="bg-white/90 backdrop-blur px-6 py-3 rounded-full shadow-lg border border-gray-100 text-violet-600 font-bold animate-bounce">
                                                                        استمر في القراءة في النسخة الكاملة 👇
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* 7. VIDEO TESTIMONIALS */}
                                                        {section.type === 'video_testimonials' && (
                                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                                                                {[1, 2, 3].map(i => (
                                                                    <div key={i} className="aspect-9/16 bg-gray-900 rounded-2xl relative overflow-hidden group cursor-pointer shadow-lg">
                                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-transparent transition-colors">
                                                                            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white"><Play size={20} fill="currentColor" /></div>
                                                                        </div>
                                                                        <div className="absolute bottom-0 left-0 w-full p-4 bg-linear-to-t from-black/80 to-transparent text-white text-right">
                                                                            <p className="font-bold text-sm">محمد علي</p>
                                                                            <p className="text-xs opacity-80">زاد مبيعاته 300%</p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}

                                                        {/* DYNAMIC BLOCKS CONTAINER */}
                                                        {/* ROWS RENDERER */}
                                                        {/* ROWS RENDERER */}
                                                        <RowRenderer
                                                            rows={section.rows || []}
                                                            sectionId={section.id}
                                                            selectedRowId={selectedRowId}
                                                            selectedColumnId={selectedColumnId}
                                                            selectedBlockId={selectedBlockId}
                                                            isPreviewMode={isPreviewMode}
                                                            now={now}
                                                            onHover={(item) => {
                                                                if (isPreviewMode) return;

                                                                if (item) {
                                                                    // Clear timeout if entering a new item (or re-entering)
                                                                    if (hoverTimeoutRef.current) {
                                                                        clearTimeout(hoverTimeoutRef.current);
                                                                        hoverTimeoutRef.current = null;
                                                                    }
                                                                    setHoveringElement(item);
                                                                } else {
                                                                    // Leave event - delay clearing
                                                                    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                                                                    hoverTimeoutRef.current = setTimeout(() => {
                                                                        setHoveringElement(null);
                                                                    }, 200);
                                                                }
                                                            }}
                                                            onSelectRow={(e, rowId, sId) => {
                                                                if (isPreviewMode) return;
                                                                e.stopPropagation();
                                                                setSelectedRowId(rowId);
                                                                setSelectedSectionId(sId);
                                                                setSelectedColumnId(null);
                                                                setSelectedBlockId(null);
                                                                // Hybrid mode
                                                                setActiveRightTab('properties');
                                                            }}
                                                            onSelectColumn={(e, colId, rowId, sId) => {
                                                                if (isPreviewMode) return;
                                                                e.stopPropagation();
                                                                setSelectedColumnId(colId);
                                                                setSelectedRowId(rowId);
                                                                setSelectedSectionId(sId);
                                                                setSelectedBlockId(null);
                                                                // Hybrid mode
                                                                setActiveRightTab('properties');
                                                            }}
                                                            onSelectBlock={(e, blockId, sId) => {
                                                                if (isPreviewMode) return;
                                                                e.stopPropagation();
                                                                setSelectedBlockId(blockId);
                                                                setSelectedSectionId(sId);
                                                                // Hybrid mode
                                                                setActiveRightTab('properties');
                                                            }}
                                                            onDeleteBlock={(e) => {
                                                                if (isPreviewMode) return;
                                                                e.stopPropagation(); handleDelete();
                                                            }}
                                                            onDrop={handleDrop}
                                                        />      {/* Legacy/Template Content Support */}
                                                        {(!section.rows || section.rows.length === 0) && (
                                                            <div className="space-y-2 relative">
                                                                {section.blocks?.map(block => (
                                                                    <div key={block.id} className={`relative rounded-sm ${!isPreviewMode ? 'group/block hover:outline-2 hover:outline-orange-400' : ''}`}>
                                                                        {!isPreviewMode && (
                                                                            <div className="absolute -top-3 left-0 bg-orange-400 text-white text-[9px] px-1 rounded-t opacity-0 group-hover/block:opacity-100 transition-opacity z-30 pointer-events-none">
                                                                                {block.type} (Legacy)
                                                                            </div>
                                                                        )}
                                                                        <BlockRenderer
                                                                            block={block}
                                                                            isSelected={selectedBlockId === block.id && !isPreviewMode}
                                                                            onSelect={(e) => {
                                                                                if (isPreviewMode) return;
                                                                                e.stopPropagation();
                                                                                setSelectedBlockId(block.id);
                                                                                setSelectedSectionId(section.id);
                                                                                // Hybrid mode
                                                                                setActiveRightTab('properties');
                                                                            }}
                                                                            onDelete={(e) => {
                                                                                if (isPreviewMode) return;
                                                                                e.stopPropagation(); handleDelete();
                                                                            }}
                                                                            now={now}
                                                                        />
                                                                    </div>
                                                                ))}

                                                                {/* Drop Hint for creating first Row */}
                                                                {!isPreviewMode && (
                                                                    <div
                                                                        className="mt-4 h-24 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
                                                                        onDragOver={(e) => e.preventDefault()}
                                                                        onDrop={(e) => handleDrop(e, section.id)}
                                                                    >
                                                                        اسحب العناصر هنا لا يشاء صف جديد
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}


                                                        {/* Selected Label */}
                                                        {selectedSectionId === section.id && (
                                                            <div className="absolute top-0 right-0 bg-violet-600 text-white text-[10px] px-2 py-0.5 rounded-bl opacity-100">
                                                                {section.type} Selected
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}

                                                {/* Empty Page State */}
                                                {activePage.sections.length === 0 && (
                                                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50 m-8 rounded-2xl border-2 border-dashed border-gray-200">
                                                        <LayoutGrid size={48} className="mb-4 text-gray-300" />
                                                        <p className="text-lg font-medium">هذه الصفحة فارغة</p>
                                                        <p className="text-sm">اسحب قسماً جديداً للبدء</p>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="p-20 text-center">Loading...</div>
                                        )}
                                    </div>
                                </ErrorBoundary>
                            </div>
                        </div>

                        {/* Right Panel (Properties + History) */}
                        {!isPreviewMode && (
                            <div className={`w-[300px] bg-white border-l border-gray-200 dark:bg-gray-800 dark:border-gray-700 transition-all flex flex-col ${(selectedSectionId || activeRightTab === 'history') ? 'mr-0' : '-mr-[300px]'}`}>

                                {/* Right Panel Tabs */}
                                <div className="flex border-b border-gray-200 dark:border-gray-700">
                                    <button
                                        onClick={() => setActiveRightTab('properties')}
                                        className={`flex-1 py-3 text-xs font-bold border-b-2 transition-colors ${activeRightTab === 'properties' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}
                                    >
                                        <Settings size={14} className="inline mx-1" /> الخصائص
                                    </button>
                                    <button
                                        onClick={() => setActiveRightTab('history')}
                                        className={`flex-1 py-3 text-xs font-bold border-b-2 transition-colors ${activeRightTab === 'history' ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}
                                    >
                                        <History size={14} className="inline mx-1" /> السجل
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto">
                                    {activeRightTab === 'properties' ? (
                                        renderProperties()
                                    ) : (
                                        <FunnelHistoryPanel
                                            funnelId={funnel?.id || 'temp'}
                                            currentUser="Yaseen"
                                            onRestore={handleRestoreVersion}
                                            refreshTrigger={saveTrigger}
                                        />
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <FunnelAnalytics funnel={funnel} />
                )}

            </div>
            {/* AI Panel Overlay */}
            {/* AI Panel Overlay (Removed) */}

            {/* Color Picker Modal */}
            {/* Color Picker Modal */}
            {
                activeColorPicker && (() => {
                    const getActiveColor = () => {
                        let activeBlock: any = funnel?.pages.find(p => p.id === activePageId)
                            ?.sections.find(s => s.id === selectedSectionId)
                            ?.blocks?.find(b => b.id === selectedBlockId);

                        // Support Nested Logic
                        if (!activeBlock && selectedBlockId) {
                            const section = funnel?.pages.find(p => p.id === activePageId)?.sections.find(s => s.id === selectedSectionId);
                            if (section?.rows) {
                                for (const row of section.rows) {
                                    for (const col of row.columns) {
                                        const found = col.blocks.find(b => b.id === selectedBlockId);
                                        if (found) { activeBlock = found; break; }
                                    }
                                    if (activeBlock) break;
                                }
                            }
                        }

                        if (!activeBlock && selectedSectionId && !selectedBlockId && !selectedRowId) {
                            activeBlock = funnel?.pages.find(p => p.id === activePageId)?.sections.find(s => s.id === selectedSectionId);
                        }

                        if (!activeBlock) return '#000000';

                        const key = activeColorPicker.key;
                        if (key.startsWith('style.')) {
                            const styleKey = key.split('.')[1];
                            return (activeBlock.style as any)?.[styleKey] || '';
                        }
                        if (key.startsWith('content.')) {
                            const contentKey = key.split('.')[1];
                            return activeBlock.content?.[contentKey] || '';
                        }
                        return activeBlock.content?.[key] || '';
                    };

                    return (
                        <ColorPicker
                            color={getActiveColor()}
                            onChange={(val) => updateContent(activeColorPicker.key, val)}
                            onClose={() => setActiveColorPicker(null)}
                            anchorRect={activeColorPicker.anchorRect}
                        />
                    );
                })()
            }

        </div >
    );
};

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
