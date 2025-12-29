import React, { useMemo } from 'react';
import { FunnelBlock, FunnelRow, FunnelSection } from '../../types';
import { ArrowRight, Box, Type, MousePointerClick, Image as ImageIcon, Video, Columns, Layout, Trash2 } from 'lucide-react';
import { CommonSettings } from './settings/CommonSettings';
import { ButtonSettings } from './settings/ButtonSettings';
import { MediaSettings } from './settings/MediaSettings';
import { FormSettings } from './settings/FormSettings';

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
            default: return { label: 'خصائص العنصر', icon: <Box size={16} />, sub: `${block.type} Element` };
        }
    }, [element, elementType]);

    const renderSpecificSettings = () => {
        if (elementType !== 'block') return null;

        const block = element as FunnelBlock;
        const normalizedType = block.type?.toLowerCase() || ''; // 🟢 FIX: Normalize Check

        switch (normalizedType) {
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
                                        onClick={() => onUpdate({ style: { ...block.style, textAlign: align } })} // Use style, not styles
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
            default:
                return null;
        }
    };

    return (
        <div className="w-[320px] bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden shrink-0 z-20 shadow-xl animate-in fade-in slide-in-from-right-4 duration-300">
            {/* Header */}
            <div className="flex items-center gap-2 p-4 border-b border-gray-100 bg-slate-50">
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"
                    title="Close Properties"
                >
                    <ArrowRight size={20} />
                </button>
                <div className="flex flex-1 flex-col">
                    <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                        {headerInfo.icon}
                        <span>{headerInfo.label}</span>
                    </div>
                    <span className="text-[10px] mt-0.5 text-slate-500">{headerInfo.sub}</span>
                </div>
                {onDelete && (
                    <button onClick={onDelete} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors" title="Delete Element">
                        <Trash2 size={16} />
                    </button>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-6">

                {/* 1. Specific Settings (Top Priority) */}
                {renderSpecificSettings()}

                {/* Divider */}
                {elementType === 'block' && ['text', 'headline', 'subheadline', 'paragraph', 'quote', 'button', 'image', 'video', 'input', 'textarea', 'select', 'checkbox', 'radio', 'form'].includes((element as FunnelBlock).type.toLowerCase()) && (
                    <div className="border-t border-slate-100 my-4"></div>
                )}

                {/* 2. Common Settings */}
                <CommonSettings block={element} updateBlock={handleUpdate} />

            </div>
        </div>
    );
};
