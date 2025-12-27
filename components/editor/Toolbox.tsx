'use client';

import React from 'react';
import {
    Type,
    Image as ImageIcon,
    MousePointerClick,
    Video,
    Box,
    ClipboardList,
    Layout,
    Columns,
    FormInput
} from 'lucide-react';

const TOOLS = [
    { type: 'section', label: 'قسم', icon: Layout },
    { type: 'row', label: 'صف', icon: Columns },
    { type: 'headline', label: 'عنوان', icon: Type },
    { type: 'text', label: 'نص', icon: Type },
    { type: 'image', label: 'صورة', icon: ImageIcon },
    { type: 'button', label: 'زر', icon: MousePointerClick },
    { type: 'video', label: 'فيديو', icon: Video },
    { type: 'form', label: 'نموذج', icon: FormInput },
    // The requested new tool
    { type: 'funnel-form', label: 'استمارة القمع', icon: ClipboardList },
];

export const Toolbox = () => {

    const handleDragStart = (e: React.DragEvent, type: string) => {
        e.dataTransfer.setData('dragType', type);
        e.dataTransfer.effectAllowed = 'copy';
    };

    return (
        <div className="grid grid-cols-2 gap-3">
            {TOOLS.map((tool) => (
                <div
                    key={tool.type}
                    draggable
                    onDragStart={(e) => handleDragStart(e, tool.type)}
                    className="flex flex-col items-center justify-center p-4 border border-slate-200 rounded-lg hover:bg-gray-50 cursor-grab aspect-square transition-all bg-white shadow-sm group select-none"
                    title={tool.label}
                >
                    <tool.icon className="w-6 h-6 text-slate-500 group-hover:text-purple-600 transition-colors" />
                    <span className="text-xs mt-2 font-medium text-slate-600 group-hover:text-purple-700 text-center leading-tight">
                        {tool.label}
                    </span>
                </div>
            ))}
        </div>
    );
};
