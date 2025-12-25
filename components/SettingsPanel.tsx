
import React from 'react';
import { Settings, Save, Trash2, ChevronDown, LayoutGrid, Box, Type, CreditCard, Monitor, Video, Mail } from 'lucide-react';
import { useEditor } from './editor/EditorContext';
import { TypographySettings } from './editor/settings/TypographySettings';
import { ButtonSettings } from './editor/settings/ButtonSettings';
import { MediaSettings } from './editor/settings/MediaSettings';
import { LayoutSettings } from './editor/settings/LayoutSettings';
import { FormSettings } from './editor/settings/FormSettings';
import { CommonSettings } from './editor/settings/CommonSettings';

export const SettingsPanel: React.FC = () => {
    const { state, actions } = useEditor();
    const { selectedElement, selectedElementType } = state;

    if (!selectedElement) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400 text-center p-6">
                <Settings size={48} className="mb-4 opacity-20" />
                <p className="font-bold">لا يوجد عنصر محدد</p>
                <p className="text-xs mt-2">اضغط على أي عنصر في الصفحة لتعديل خصائصه</p>
            </div>
        );
    }

    // Adapter for "Root" properties and Dot Notation (content.text, style.color)
    const handleUpdate = (path: string | object, value?: any) => {
        if (!selectedElement) return;

        if (typeof path === 'object') {
            actions.updateElement(selectedElement.id, path);
            return;
        }

        // Handle dot notation (e.g. style.fontSize, content.text)
        if (typeof path === 'string' && path.includes('.')) {
            const [parent, key] = path.split('.');
            // Construct nested payload: { style: { fontSize: value } }
            const payload = { [parent]: { [key]: value } };
            actions.updateElement(selectedElement.id, payload);
            return;
        }

        // Direct update
        actions.updateElement(selectedElement.id, { [path]: value });
    };

    // Render Specific Settings based on Type
    const renderSpecificSettings = () => {
        // Sections / Rows / Columns
        if (selectedElementType === 'section' || selectedElementType === 'row' || selectedElementType === 'column') {
            // Check if LayoutSettings supports 'section' | 'row' | 'column'
            // Casting generic element to 'any' to satisfy prop types if strictly defined in sub-components
            return <LayoutSettings block={selectedElement as any} updateBlock={handleUpdate} type={selectedElementType} />;
        }

        // Blocks
        const blockType = (selectedElement as any).type;
        switch (blockType) {
            case 'headline':
            case 'text':
            case 'paragraph':
            case 'list':
            case 'quote':
                return <TypographySettings block={selectedElement as any} updateBlock={handleUpdate} />;

            case 'button':
                return <ButtonSettings block={selectedElement as any} updateBlock={handleUpdate} />;

            case 'image':
            case 'video':
            case 'audio':
                return <MediaSettings block={selectedElement as any} updateBlock={handleUpdate} />;

            case 'input':
            case 'textarea':
            case 'select':
            case 'checkbox':
            case 'radio':
            case 'form': // Form Container
                return <FormSettings block={selectedElement as any} updateBlock={handleUpdate} />;

            default:
                return (
                    <div className="p-3 bg-yellow-50 text-yellow-700 text-xs rounded border border-yellow-200">
                        نوع العنصر: <b>{blockType}</b>
                    </div>
                );
        }
    };

    // Header Info
    const getHeaderInfo = () => {
        if (selectedElementType === 'section') return { title: 'تعديل القسم', icon: <LayoutGrid size={16} /> };
        if (selectedElementType === 'row') return { title: 'تعديل الصف', icon: <Box size={16} /> };
        if (selectedElementType === 'column') return { title: 'تعديل العمود', icon: <Box size={16} /> };

        const type = (selectedElement as any).type;
        if (type === 'button') return { title: 'تعديل الزر', icon: <Monitor size={16} /> };
        if (type === 'text') return { title: 'تعديل النص', icon: <Type size={16} /> };
        if (type === 'image') return { title: 'تعديل الصورة', icon: <Video size={16} /> }; // Icon mismatch but ok

        return { title: 'تعديل العنصر', icon: <Settings size={16} /> };
    };

    const header = getHeaderInfo();

    return (
        <div className="flex flex-col h-full font-sans bg-white border-r border-gray-200 shadow-xl z-20 w-[320px]">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <div className="flex items-center gap-2 font-bold text-gray-700">
                    {header.icon}
                    <span>{header.title}</span>
                </div>
                <div className="flex gap-1">
                    <button
                        onClick={() => actions.saveFunnel()}
                        className="text-gray-500 hover:text-violet-600 p-1 rounded"
                        title="Save"
                    >
                        <Save size={16} />
                    </button>
                    {/* Delete button removed for safety or requires implementation */}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">

                {/* 1. Specific Settings */}
                {renderSpecificSettings()}

                <div className="border-t border-gray-100 my-4"></div>

                {/* 2. Common Settings (FIX: Placed outside conditional rendering) */}
                <CommonSettings block={selectedElement} updateBlock={handleUpdate} />

                {/* Debug Info */}
                <div className="mt-8 pt-4 border-t border-gray-100 opacity-50">
                    <span className="text-[10px] text-gray-400 font-mono">ID: {selectedElement.id}</span>
                </div>
            </div>
        </div>
    );
};
