'use client';
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import {
    LayoutGrid, Type, Image, Play, Music,
    AlignLeft, List, MousePointerClick, FormInput,
    Box, Columns, GripVertical, ChevronDown, RectangleHorizontal,
    Clock, HelpCircle, BoxSelect, Code, Minus, Share2, Star
} from 'lucide-react';

// Draggable Item Helper Component
const SidebarItem = ({ type, label, icon: Icon, isGrid = false }: any) => {
    const { attributes, listeners, setNodeRef } = useDraggable({
        id: type,
        data: { type, label }
    });

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={`
                group relative bg-white border border-slate-200 rounded-lg cursor-grab active:cursor-grabbing hover:border-purple-500 hover:shadow-md transition-all select-none
                ${isGrid ? 'flex flex-col items-center justify-center p-4 aspect-square gap-2' : 'flex items-center gap-3 p-3 mb-2 hover:bg-slate-50'}
            `}
        >
            <div className={`${isGrid ? 'text-slate-500 group-hover:text-purple-600' : 'text-slate-400 group-hover:text-purple-600'}`}>
                <Icon size={isGrid ? 24 : 18} />
            </div>
            <span className={`font-bold text-slate-700 group-hover:text-purple-700 ${isGrid ? 'text-xs' : 'text-sm'}`}>
                {label}
            </span>
            {!isGrid && <GripVertical size={14} className="ml-auto text-slate-300 opacity-0 group-hover:opacity-100" />}
        </div>
    );
};

export default function Sidebar() {
    return (
        <aside className="w-80 flex-shrink-0 bg-white border-l border-slate-200 h-full overflow-y-auto custom-scrollbar select-none z-20 shadow-xl">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 bg-white sticky top-0 z-10">
                <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                    <LayoutGrid size={20} className="text-purple-600" />
                    المكونات
                </h2>
                <p className="text-xs text-slate-400 mt-1">اسحب وأفلت لبناء صفحتك</p>
            </div>

            <div className="p-5 space-y-8 pb-20">
                {/* 1. Layouts (Grid) */}
                <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">الهيكلة العامة</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <SidebarItem type="section" label="قسم" icon={Box} isGrid />
                        <SidebarItem type="row-1" label="صف (1)" icon={RectangleHorizontal} isGrid />
                        <SidebarItem type="row-2" label="عمودين" icon={Columns} isGrid />
                        <SidebarItem type="row-3" label="3 أعمدة" icon={LayoutGrid} isGrid />
                    </div>
                </div>

                {/* 2. Groups (Accordions) */}
                <div className="space-y-4">
                    {/* Text Group */}
                    <details className="group" open>
                        <summary className="flex items-center justify-between cursor-pointer list-none mb-3 text-sm font-bold text-slate-800 hover:text-purple-600 select-none">
                            <span className="flex items-center gap-2"><Type size={16} /> النصوص</span>
                            <ChevronDown size={14} className="transition-transform group-open:rotate-180 text-slate-400" />
                        </summary>
                        <div className="pr-2 space-y-1 border-r-2 border-slate-100 mr-1.5 animate-in slide-in-from-top-2 duration-200">
                            <SidebarItem type="headline" label="عنوان رئيسي" icon={Type} />
                            <SidebarItem type="paragraph" label="فقرة نصية" icon={AlignLeft} />
                            <SidebarItem type="list" label="قائمة نقطية" icon={List} />
                        </div>
                    </details>

                    {/* Media Group */}
                    <details className="group" open>
                        <summary className="flex items-center justify-between cursor-pointer list-none mb-3 text-sm font-bold text-slate-800 hover:text-purple-600 select-none">
                            <span className="flex items-center gap-2"><Image size={16} /> الوسائط</span>
                            <ChevronDown size={14} className="transition-transform group-open:rotate-180 text-slate-400" />
                        </summary>
                        <div className="pr-2 space-y-1 border-r-2 border-slate-100 mr-1.5 animate-in slide-in-from-top-2 duration-200">
                            <SidebarItem type="image" label="صورة" icon={Image} />
                            <SidebarItem type="video" label="فيديو" icon={Play} />
                            <SidebarItem type="audio" label="صوت" icon={Music} />
                        </div>
                    </details>

                    {/* Forms Group */}
                    <details className="group" open>
                        <summary className="flex items-center justify-between cursor-pointer list-none mb-3 text-sm font-bold text-slate-800 hover:text-purple-600 select-none">
                            <span className="flex items-center gap-2"><FormInput size={16} /> النماذج</span>
                            <ChevronDown size={14} className="transition-transform group-open:rotate-180 text-slate-400" />
                        </summary>
                        <div className="pr-2 space-y-1 border-r-2 border-slate-100 mr-1.5 animate-in slide-in-from-top-2 duration-200">
                            <SidebarItem type="input" label="حقل إدخال" icon={FormInput} />
                            <SidebarItem type="form-container" label="حاوية نموذج (Form Box)" icon={BoxSelect} />
                            <SidebarItem type="button" label="زر إجراء" icon={MousePointerClick} />
                        </div>
                    </details>

                    {/* Visuals Group */}
                    <details className="group" open>
                        <summary className="flex items-center justify-between cursor-pointer list-none mb-3 text-sm font-bold text-slate-800 hover:text-purple-600 select-none">
                            <span className="flex items-center gap-2"><Star size={16} /> عناصر بصرية</span>
                            <ChevronDown size={14} className="transition-transform group-open:rotate-180 text-slate-400" />
                        </summary>
                        <div className="pr-2 space-y-1 border-r-2 border-slate-100 mr-1.5 animate-in slide-in-from-top-2 duration-200">
                            <SidebarItem type="divider" label="فاصل (Divider)" icon={Minus} />
                            <SidebarItem type="social" label="مشاركة (Share)" icon={Share2} />
                            <SidebarItem type="icon" label="أيقونة (Icon)" icon={Star} />
                        </div>
                    </details>

                    {/* Advanced Group */}
                    <details className="group" open>
                        <summary className="flex items-center justify-between cursor-pointer list-none mb-3 text-sm font-bold text-slate-800 hover:text-purple-600 select-none">
                            <span className="flex items-center gap-2"><BoxSelect size={16} /> متقدم</span>
                            <ChevronDown size={14} className="transition-transform group-open:rotate-180 text-slate-400" />
                        </summary>
                        <div className="pr-2 space-y-1 border-r-2 border-slate-100 mr-1.5 animate-in slide-in-from-top-2 duration-200">
                            <SidebarItem type="countdown" label="عداد تنازلي" icon={Clock} />
                            <SidebarItem type="faq" label="أسئلة شائعة" icon={HelpCircle} />
                            <SidebarItem type="content-box" label="صندوق محتوى" icon={BoxSelect} />
                            <SidebarItem type="html" label="كود HTML" icon={Code} />
                        </div>
                    </details>
                </div>
            </div>
        </aside>
    );
}
