import React, { useMemo } from 'react';
import { FunnelBlock, FunnelRow, FunnelSection } from '../../types';
import { ArrowRight, Box, Type, MousePointerClick, Image as ImageIcon, Video, Columns, Layout, Trash2 } from 'lucide-react';
import { CommonSettings } from './settings/CommonSettings';
import { TypographySettings } from './settings/TypographySettings';
import { ButtonSettings } from './settings/ButtonSettings';
import { MediaSettings } from './settings/MediaSettings';
import { FormSettings } from './settings/FormSettings';

interface PropertiesPanelProps {
    element: FunnelBlock | FunnelRow | FunnelSection; // Using union type
    elementType: 'block' | 'row' | 'section';
    onUpdate: (updates: any) => void;
    onClose: () => void;
    onDelete?: () => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ element, elementType, onUpdate, onClose, onDelete }) => {

    // Adapter for the new 'updateBlock' signature used in Settings components
    const handleUpdate = (path: string | object, value?: any) => {
        if (typeof path === 'object') {
            onUpdate(path);
        } else {
            // Support dot notation conversion if simpler update method is needed upstream
            // But usually this onUpdate (Active Update) propagates fine.
            // If the key is e.g. 'style.backgroundColor', we might need to deep merge.
            // Assuming onUpdate handles partial updates or key-value pairs.
            // For robust deep updates, we'd do it here, but let's stick to the interface.

            // Check if dot notation (e.g. style.color)
            if (path.includes('.')) {
                const [parent, key] = path.split('.');
                // We need to pass the full object for that property to ensure purity?
                // Actually the best pattern for `onUpdate` is to expect a partial object merging.
                // So if we have style.color, we want to send { style: { ...element.style, color: value } }
                // But `element` is prop. We can construct it.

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

    // Determine the type label and icon
    const headerInfo = useMemo(() => {
        if (elementType === 'section') return { label: 'خصائص القسم', icon: <Layout size={16} />, sub: 'تعديل القسم' };
        if (elementType === 'row') return { label: 'خصائص الصف', icon: <Columns size={16} />, sub: 'تعديل الصف' };

        const block = element as FunnelBlock;
        if (!block.type) return { label: 'غير معروف', icon: <Box size={16} />, sub: 'Unknown' };

        switch (block.type) {
            case 'text': return { label: 'خصائص النص', icon: <Type size={16} />, sub: 'Text Element' };
            case 'headline': return { label: 'خصائص العنوان', icon: <Type size={16} />, sub: 'Headline Element' };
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
        switch (block.type) {
            case 'text':
            case 'headline':
            case 'paragraph':
            case 'quote':
                return <TypographySettings block={block} updateBlock={handleUpdate} />;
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
            // Add explicit case for form-container if needed or rely on default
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

                {/* Divider if we have specific settings */}
                {elementType === 'block' && ['text', 'headline', 'paragraph', 'quote', 'button', 'image', 'video', 'input', 'textarea', 'select', 'checkbox', 'radio', 'form'].includes((element as FunnelBlock).type) && (
                    <div className="border-t border-slate-100 my-4"></div>
                )}

                {/* 2. Common Settings (Rendered ONCE here) */}
                <CommonSettings block={element} updateBlock={handleUpdate} />

            </div>
        </div>
    );
};
