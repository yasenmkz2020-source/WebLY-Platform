import React, { useMemo } from 'react';
import { FunnelBlock, FunnelRow, FunnelSection } from '../../types';
import { ArrowRight, Box, Type, MousePointerClick, Image as ImageIcon, Video, Columns, Layout, Trash2, Clock, HelpCircle, BoxSelect, Code, LayoutGrid, Palette, Square } from 'lucide-react';
import { CommonSettings } from './settings/CommonSettings';
import { ButtonSettings } from './settings/ButtonSettings';
import { MediaSettings } from './settings/MediaSettings';
import { FormSettings } from './settings/FormSettings';
import { SpacingControl } from './settings/SpacingControl';
import { BackgroundControl } from './settings/BackgroundControl';
import { BorderControl } from './settings/BorderControl';

interface PropertiesPanelProps {
    element: FunnelBlock | FunnelRow | FunnelSection;
    elementType: 'block' | 'row' | 'section';
    onUpdate: (updates: any) => void;
    onClose: () => void;
    onDelete?: () => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ element, elementType, onUpdate, onClose, onDelete }) => {

    const handleUpdate = (path: string | object, value?: any) => {
        if (typeof path === 'object') {
            onUpdate(path);
        } else {
            if (path.includes('.')) {
                const [parent, key] = path.split('.');
                const currentParentObj = (element as any)[parent] || {};
                onUpdate({
                    [parent]: {
                        ...currentParentObj,
                        [key]: value
                    }
                });
            } else {
                onUpdate({ [path]: value });
            }
        }
    };

    const headerInfo = useMemo(() => {
        if (elementType === 'section') return { label: 'خصائص القسم', icon: <Layout size={16} />, sub: 'تعديل القسم' };
        if (elementType === 'row') return { label: 'خصائص الصف', icon: <Columns size={16} />, sub: 'تعديل الصف' };

        const block = element as FunnelBlock;
        const normalizedType = block.type?.toLowerCase() || '';

        if (!block.type) return { label: 'غير معروف', icon: <Box size={16} />, sub: 'Unknown' };

        switch (normalizedType) {
            case 'text': return { label: 'خصائص النص', icon: <Type size={16} />, sub: 'Text Element' };
            case 'headline': return { label: 'خصائص العنوان', icon: <Type size={16} />, sub: 'Headline Element' };
            case 'subheadline': return { label: 'خصائص العنوان الفرعي', icon: <Type size={16} />, sub: 'Sub-headline' };
            case 'paragraph': return { label: 'خصائص الفقرة', icon: <Type size={16} />, sub: 'Paragraph Element' };
            case 'button': return { label: 'خصائص الزر', icon: <MousePointerClick size={16} />, sub: 'Button Element' };
            case 'image': return { label: 'خصائص الصورة', icon: <ImageIcon size={16} />, sub: 'Image Element' };
            case 'video': return { label: 'خصائص الفيديو', icon: <Video size={16} />, sub: 'Video Element' };
            case 'input': return { label: 'خصائص الحقل', icon: <Type size={16} />, sub: 'Form Input' };
            case 'form-container': return { label: 'نموذج', icon: <Box size={16} />, sub: 'Form Container' };
            case 'countdown': return { label: 'عداد تنازلي', icon: <Clock size={16} />, sub: 'Countdown Timer' };
            case 'faq': return { label: 'أسئلة شائعة', icon: <HelpCircle size={16} />, sub: 'FAQ List' };
            case 'content-box': return { label: 'صندوق محتوى', icon: <BoxSelect size={16} />, sub: 'Content Box' };
            case 'html': return { label: 'كود HTML', icon: <Code size={16} />, sub: 'Raw HTML' };
            default: return { label: 'خصائص العنصر', icon: <Box size={16} />, sub: `${block.type} Element` };
        }
    }, [element, elementType]);

    const renderSpecificSettings = () => {
        const block = element as any;
        let normalizedType = block.type?.toLowerCase() || '';

        if (elementType === 'section') normalizedType = 'section';
        else if (elementType === 'row' || normalizedType.startsWith('row')) normalizedType = 'row';

        const updateElement = (id: string, updates: any) => onUpdate(updates);

        // Setup for Section/Row Settings
        const styles = block.style || {};
        const updateStyles = (newStyles: any) => onUpdate({ style: { ...styles, ...newStyles } });

        switch (normalizedType) {
            case 'section':
            case 'row':
                return (
                    <div className='flex flex-col gap-6 animate-in fade-in slide-in-from-top-2 duration-300'>
                        {/* 1. LAYOUT (Spacing) */}
                        <div className='border-b border-slate-100 pb-4'>
                            <h4 className='font-bold text-sm mb-3 flex items-center gap-2 text-slate-800'>
                                <LayoutGrid size={16} className="text-purple-600" /> الأبعاد (Layout)
                            </h4>
                            <SpacingControl
                                label='الهوامش الداخلية (Padding)'
                                values={styles}
                                prefix="padding"
                                onChange={(key: string, val: string) => updateStyles({ [key]: val })}
                            />
                            <div className='h-4' />
                            <SpacingControl
                                label='الهوامش الخارجية (Margin)'
                                values={styles}
                                prefix="margin"
                                onChange={(key: string, val: string) => updateStyles({ [key]: val })}
                            />
                        </div>

                        {/* 2. DECORATION (Background) */}
                        <div className='border-b border-slate-100 pb-4'>
                            <h4 className='font-bold text-sm mb-3 flex items-center gap-2 text-slate-800'>
                                <Palette size={16} className="text-pink-600" /> الخلفية (Background)
                            </h4>
                            <BackgroundControl
                                style={styles}
                                onChange={(key: string, val: string) => updateStyles({ [key]: val })}
                            />
                        </div>

                        {/* 3. BORDERS & SHADOWS */}
                        <div className='border-b border-slate-100 pb-4'>
                            <h4 className='font-bold text-sm mb-3 flex items-center gap-2 text-slate-800'>
                                <Square size={16} className="text-blue-600" /> الحدود (Borders)
                            </h4>
                            <BorderControl
                                style={styles}
                                onChange={(key: string, val: string) => updateStyles({ [key]: val })}
                            />
                        </div>
                    </div>
                );

            // GROUP ALL TEXT TYPES
            case 'headline':
            case 'subheadline':
            case 'paragraph':
            case 'text':
            case 'bullet-list':
                return (
                    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        {/* Content Input */}
                        <div>
                            <label className="text-xs font-bold text-slate-500 mb-1 block">المحتوى</label>
                            <textarea
                                value={typeof block.content === 'string' ? block.content : (block.content as any)?.text || ''}
                                onChange={(e) => onUpdate({ content: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-purple-500 transition-all min-h-[100px] bg-slate-50 focus:bg-white resize-y"
                                placeholder="اكتب شيئاً..."
                                dir="auto"
                            />
                        </div>

                        {/* ALIGNMENT */}
                        <div>
                            <label className="text-xs font-bold text-slate-500 mb-1 block">المحاذاة (Alignment)</label>
                            <div className="flex bg-slate-100 p-1 rounded-md">
                                {['left', 'center', 'right'].map((align) => (
                                    <button
                                        key={align}
                                        onClick={() => onUpdate({ style: { ...block.style, textAlign: align } })}
                                        className={`flex-1 py-1 rounded text-sm transition ${block.style?.textAlign === align ? 'bg-white shadow text-purple-600 font-bold' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        {align === 'right' ? 'يمين' : align === 'center' ? 'وسط' : 'يسار'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* FONT COLORS & SIZE */}
                        <div className="grid grid-cols-2 gap-3 mt-2">
                            <div>
                                <label className="text-xs text-slate-500 mb-1 block">اللون</label>
                                <div className="flex items-center gap-2 border rounded p-1">
                                    <input
                                        type="color"
                                        value={block.style?.color || '#000000'}
                                        onChange={(e) => onUpdate({ style: { ...block.style, color: e.target.value } })}
                                        className="w-8 h-8 rounded cursor-pointer border-none bg-transparent p-0"
                                    />
                                    <span className="text-xs text-slate-400 font-mono dir-ltr">{block.style?.color || '#000'}</span>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-slate-500 mb-1 block">الحجم (px)</label>
                                <input
                                    type="number"
                                    value={parseInt(block.style?.fontSize?.toString().replace('px', '') || '16')}
                                    onChange={(e) => onUpdate({ style: { ...block.style, fontSize: `${e.target.value}px` } })}
                                    className="w-full p-2 border rounded text-sm"
                                />
                            </div>
                        </div>
                    </div>
                );

            case 'button':
                return <ButtonSettings block={block} updateBlock={handleUpdate} />;
            case 'image':
            case 'video':
                return <MediaSettings block={block} updateBlock={handleUpdate} />;
            case 'input':
            case 'textarea':
            case 'select':
            case 'checkbox':
            case 'radio':
            case 'form':
                return <FormSettings block={block} updateBlock={handleUpdate} />;
            case 'form-container':
                return <div className="p-4 text-xs text-gray-500">حاوية النموذج (إعدادات قريباً)</div>;

            // 1. COUNTDOWN SETTINGS
            case 'countdown':
                return (
                    <div className='flex flex-col gap-3'>
                        <label className='font-bold text-xs text-slate-500'>تاريخ الانتهاء (End Date)</label>
                        <input
                            type='datetime-local'
                            value={(block.content as any)?.date || ''}
                            onChange={(e) => updateElement(block.id, { content: { ...(block.content as any), date: e.target.value } })}
                            className='border p-2 rounded bg-white w-full text-xs'
                        />
                        <p className='text-[10px] text-slate-400'>The timer will count down to this date.</p>
                    </div>
                );

            // 2. CONTENT BOX SETTINGS
            case 'content-box':
                return (
                    <div className='flex flex-col gap-3'>
                        <div>
                            <label className='font-bold text-xs text-slate-500 block mb-1'>العنوان (Title)</label>
                            <input
                                type='text'
                                value={(block.content as any)?.title || ''}
                                onChange={(e) => updateElement(block.id, { content: { ...(block.content as any), title: e.target.value } })}
                                className='border p-2 rounded bg-white w-full text-slate-900 border-slate-200 text-sm'
                            />
                        </div>
                        <div>
                            <label className='font-bold text-xs text-slate-500 block mb-1'>النص (Text)</label>
                            <textarea
                                value={(block.content as any)?.text || ''}
                                onChange={(e) => updateElement(block.id, { content: { ...(block.content as any), text: e.target.value } })}
                                className='border p-2 rounded bg-white w-full h-24 text-slate-900 border-slate-200 text-sm'
                            />
                        </div>
                        <div className='bg-yellow-50 p-2 text-xs text-yellow-700 rounded'>
                            Tip: Useful for guarantees or highlights.
                        </div>
                    </div>
                );

            // 3. HTML SETTINGS
            case 'html':
                return (
                    <div className='flex flex-col gap-3'>
                        <div>
                            <label className='font-bold text-xs text-slate-500 block mb-1'>كود HTML (Code)</label>
                            <textarea
                                value={typeof block.content === 'string' ? block.content : ''}
                                onChange={(e) => updateElement(block.id, { content: e.target.value })}
                                className='border p-2 rounded bg-slate-900 text-green-400 font-mono w-full h-48 text-xs'
                                placeholder='<div>...</div>'
                            />
                        </div>
                        <p className='text-[10px] text-red-500'>Warning: Invalid HTML can break the layout.</p>
                    </div>
                );

            // 4. FAQ SETTINGS
            case 'faq':
                const items = Array.isArray(block.content) ? block.content : [{ q: 'Question?', a: 'Answer' }];

                const updateItem = (index: number, key: string, val: string) => {
                    const newItems = [...items];
                    newItems[index] = { ...newItems[index], [key]: val };
                    updateElement(block.id, { content: newItems });
                };

                const addItem = () => {
                    updateElement(block.id, { content: [...items, { q: 'New Question', a: 'New Answer' }] });
                };

                const removeItem = (index: number) => {
                    const newItems = items.filter((_: any, i: number) => i !== index);
                    updateElement(block.id, { content: newItems });
                };

                return (
                    <div className="flex flex-col gap-4">
                        <label className='font-bold text-xs text-slate-500'>الأسئلة والأجوبة</label>
                        {items.map((item: any, i: number) => (
                            <div key={i} className="flex flex-col gap-2 p-3 border rounded bg-slate-50 relative group">
                                <button
                                    onClick={() => removeItem(i)}
                                    className="absolute top-2 left-2 text-slate-400 hover:text-red-500"
                                    title="Remove Question"
                                >
                                    <Trash2 size={14} />
                                </button>
                                <input
                                    value={item.q}
                                    onChange={(e) => updateItem(i, 'q', e.target.value)}
                                    className="border p-1.5 rounded text-sm w-full font-bold"
                                    placeholder="Question"
                                />
                                <textarea
                                    value={item.a}
                                    onChange={(e) => updateItem(i, 'a', e.target.value)}
                                    className="border p-1.5 rounded text-sm w-full h-16"
                                    placeholder="Answer"
                                />
                            </div>
                        ))}
                        <button onClick={addItem} className="w-full py-2 bg-purple-100 text-purple-700 font-bold rounded text-sm hover:bg-purple-200">
                            + سؤال جديد
                        </button>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="h-full flex flex-col bg-white overflow-hidden text-right select-none animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                        <ArrowRight size={18} />
                    </button>
                    <div>
                        <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                            {headerInfo.icon}
                            {headerInfo.label}
                        </h3>
                        <p className="text-[10px] text-slate-400">{headerInfo.sub}</p>
                    </div>
                </div>
                {onDelete && (
                    <button onClick={onDelete} className="text-red-500 p-2 hover:bg-red-50 rounded-full transition flex items-center gap-1 text-xs font-bold" title="Delete">
                        <Trash2 size={14} />
                        حذف
                    </button>
                )}
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar pb-20">
                {(elementType === 'section' || elementType === 'row') ? (
                    renderSpecificSettings()
                ) : (
                    <>
                        <CommonSettings
                            block={element as FunnelBlock}
                            updateBlock={handleUpdate}
                        />
                        <div className="my-6 border-t border-slate-100"></div>
                        {renderSpecificSettings()}
                    </>
                )}
            </div>

            <div className="p-3 border-t bg-slate-50 text-[10px] text-center text-slate-400">
                ID: {element.id}
            </div>
        </div>
    );
};
