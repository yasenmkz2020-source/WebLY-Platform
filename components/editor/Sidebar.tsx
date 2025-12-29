"use client";

import React, { useState } from 'react';
import {
    LayoutTemplate,
    Type,
    Image,
    FormInput,
    BarChart3,
    ChevronDown,
    ChevronRight,
    GripVertical,
    Box,
    Layout,
    Columns as Columns2, // Mapping generic columns to 2
    Grid as Columns3, // Mapping Grid to 3 columns visually
    Heading1,
    Heading2,
    AlignLeft,
    List,
    Video,
    Music,
    Smile,
    MousePointerClick,
    TextCursorInput,
    CheckSquare,
    Timer,
    Percent,
    MessageSquareQuote,
    HelpCircle
} from 'lucide-react';

// Using Column3Icon if available or Grid3x3, sticking to Grid for 3 cols proxy
// Actually Lucide has Columns3 in newer versions, if not found I'll use Grid. 
// Safest is to use generic icons available in standard lucide import. 
// I will use 'Layout' for Container, 'Box' for Section.
// For 2 Cols: Columns, For 3 Cols: Grid (or similar).

const ELEMENT_GROUPS = {
    structure: [
        { type: 'section', label: 'قسم', icon: Box },
        { type: 'container', label: 'حاوية', icon: Layout },
        { type: '2-columns', label: '2 أعمدة', icon: Columns2 },
        { type: '3-columns', label: '3 أعمدة', icon: BarChart3 }, // Using BarChart3 rotated or generic Grid
    ],
    groups: [
        {
            id: 'text',
            label: 'نصوص',
            icon: Type,
            items: [
                { type: 'headline', label: 'عنوان رئيسي', icon: Heading1 },
                { type: 'subheadline', label: 'عنوان فرعي', icon: Heading2 },
                { type: 'paragraph', label: 'فقرة نصية', icon: AlignLeft },
                { type: 'bullet-list', label: 'قائمة نقطية', icon: List },
            ]
        },
        {
            id: 'media',
            label: 'وسائط',
            icon: Image,
            items: [
                { type: 'image', label: 'صورة', icon: Image },
                { type: 'video', label: 'فيديو', icon: Video },
                { type: 'audio', label: 'صوت', icon: Music },
                { type: 'icon', label: 'أيقونة', icon: Smile },
            ]
        },
        {
            id: 'form',
            label: 'بيانات ونماذج',
            icon: FormInput,
            items: [
                { type: 'button', label: 'زر إجراء', icon: MousePointerClick },
                { type: 'input', label: 'حقل إدخال', icon: TextCursorInput },
                { type: 'checkbox', label: 'مربع اختيار', icon: CheckSquare },
                { type: 'select', label: 'قائمة منسدلة', icon: ChevronDown },
            ]
        },
        {
            id: 'marketing',
            label: 'تسويق',
            icon: BarChart3,
            items: [
                { type: 'countdown', label: 'عداد تنازلي', icon: Timer },
                { type: 'progress', label: 'شريط تقدم', icon: Percent },
                { type: 'testimonial', label: 'آراء عملاء', icon: MessageSquareQuote },
                { type: 'faq', label: 'أسئلة شائعة', icon: HelpCircle },
            ]
        }
    ]
};

const DraggableItem = ({ type, label, icon: Icon, isGrid = false }: { type: string, label: string, icon: any, isGrid?: boolean }) => {
    const handleDragStart = (e: React.DragEvent, type: string) => {
        e.dataTransfer.setData('dragType', type);
        e.dataTransfer.effectAllowed = 'copy';
    };

    return (
        <div
            draggable
            onDragStart={(e) => handleDragStart(e, type)}
            className={`
                group relative bg-white border border-slate-200 rounded-lg cursor-grab active:cursor-grabbing hover:border-violet-300 hover:shadow-md transition-all select-none
                ${isGrid ? 'flex flex-col items-center justify-center p-3 aspect-square gap-2' : 'flex items-center gap-3 p-3'}
            `}
        >
            <div className={`${isGrid ? 'text-slate-500 group-hover:text-violet-600' : 'text-slate-400 group-hover:text-violet-600'}`}>
                <Icon size={isGrid ? 24 : 18} />
            </div>

            <span className={`font-medium text-slate-600 group-hover:text-violet-700 ${isGrid ? 'text-xs' : 'text-sm'}`}>
                {label}
            </span>

            {/* Hover Grip Hint */}
            {!isGrid && (
                <div className="absolute left-2 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                    <GripVertical size={14} />
                </div>
            )}
        </div>
    );
};

export default function Sidebar() {
    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
        text: true,
        media: true,
        form: false,
        marketing: false
    });

    const toggleGroup = (id: string) => {
        setOpenGroups(prev => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <aside className="w-80 bg-white border-l border-slate-200 flex flex-col z-20 shadow-xl shadow-slate-200/50 h-full">
            {/* Sticky Header */}
            <div className="p-5 border-b border-slate-100 bg-white sticky top-0 z-10">
                <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                    <LayoutTemplate size={20} className="text-violet-600" />
                    العناصر
                </h2>
                <p className="text-xs text-slate-400 mt-1">اسحب العناصر وأفلتها في الصفحة</p>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-4 space-y-6">

                    {/* 1. Structure Group (Grid) */}
                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">الهيكلة</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {ELEMENT_GROUPS.structure.map(item => (
                                <DraggableItem key={item.type} {...item} isGrid={true} />
                            ))}
                        </div>
                    </div>

                    {/* 2. Accordion Groups */}
                    <div className="space-y-2">
                        {ELEMENT_GROUPS.groups.map(group => (
                            <div key={group.id} className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/30">
                                <button
                                    onClick={() => toggleGroup(group.id)}
                                    className="w-full flex items-center justify-between p-3 bg-white hover:bg-slate-50 transition-colors"
                                >
                                    <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                                        <group.icon size={18} className="text-violet-500" />
                                        {group.label}
                                    </div>
                                    <ChevronDown
                                        size={16}
                                        className={`text-slate-400 transition-transform duration-200 ${openGroups[group.id] ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {openGroups[group.id] && (
                                    <div className="p-3 grid gap-2 bg-slate-50/50 animate-in slide-in-from-top-1 duration-200">
                                        {group.items.map(item => (
                                            <DraggableItem key={item.type} {...item} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50">
                <div className="text-[10px] text-center text-slate-400 font-mono">
                    WebLY Editor v2.0
                </div>
            </div>
        </aside>
    );
}
