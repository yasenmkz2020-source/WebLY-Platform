import React, { useState, useEffect } from 'react';
import { motion, Reorder } from 'framer-motion';
import { GripVertical, X, Plus, Edit2, Check, Layout, StickyNote as StickyIcon, ListTodo } from 'lucide-react';
import { ActivityWidget } from './ActivityWidget';
import { StickyNote } from './StickyNote';
import { TodoList } from './TodoList';
import { SmartHint } from './SmartHint';

// --- Types ---
export type WidgetType = 'stats' | 'activity' | 'quick_actions' | 'funnels' | 'sticky_note' | 'todo_list';

export interface DashboardWidget {
    id: string;
    type: WidgetType;
    width: 'full' | '1/2' | '1/3' | '2/3';
    data?: any; // For persisting content like note text
}

// Default Widgets
const DEFAULT_WIDGETS: DashboardWidget[] = [
    { id: 'stats', type: 'stats', width: 'full' },
    { id: 'activity', type: 'activity', width: '1/3' },
    { id: 'quick_actions', type: 'quick_actions', width: '2/3' },
];

interface DraggableDashboardProps {
    renderStats: () => React.ReactNode;
    renderQuickActions: () => React.ReactNode;
    renderFunnels: () => React.ReactNode;
}

export const DraggableDashboard: React.FC<DraggableDashboardProps> = ({
    renderStats,
    renderQuickActions,
    renderFunnels
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [widgets, setWidgets] = useState<DashboardWidget[]>(DEFAULT_WIDGETS);

    // Load from local storage (mock user profile)
    useEffect(() => {
        const saved = localStorage.getItem('webly_dashboard_layout');
        if (saved) {
            try {
                setWidgets(JSON.parse(saved));
            } catch (e) { console.error("Failed to load layout", e); }
        }
    }, []);

    const saveLayout = (newWidgets: DashboardWidget[]) => {
        setWidgets(newWidgets);
        localStorage.setItem('webly_dashboard_layout', JSON.stringify(newWidgets));
    };

    const addWidget = (type: WidgetType) => {
        const newWidget: DashboardWidget = {
            id: `${type}_${Date.now()}`,
            type,
            width: type === 'stats' ? 'full' : '1/3',
            data: {}
        };
        saveLayout([...widgets, newWidget]);
    };

    const removeWidget = (id: string) => {
        saveLayout(widgets.filter(w => w.id !== id));
    };

    const updateWidgetData = (id: string, data: any) => {
        const updated = widgets.map(w => w.id === id ? { ...w, data: { ...w.data, ...data } } : w);
        saveLayout(updated); // In a real app, maybe debounce this
    };

    // Render Widget Content
    const renderWidgetContent = (widget: DashboardWidget) => {
        switch (widget.type) {
            case 'stats': return renderStats();
            case 'activity': return <ActivityWidget />;
            case 'quick_actions': return renderQuickActions();
            case 'funnels': return renderFunnels();
            case 'sticky_note':
                return <StickyNote
                    initialText={widget.data?.text}
                    onSave={(text) => updateWidgetData(widget.id, { text })}
                />;
            case 'todo_list':
                return <TodoList
                    initialTodos={widget.data?.todos}
                    onSave={(todos) => updateWidgetData(widget.id, { todos })}
                />;
            default: return <div>Unknown Widget</div>;
        }
    };

    // Width Classes
    const getWidthClass = (width: string) => {
        switch (width) {
            case 'full': return 'col-span-1 md:col-span-3'; // Assuming 3 col grid base
            case '2/3': return 'col-span-1 md:col-span-2';
            case '1/2': return 'col-span-1 md:col-span-1.5'; // Limitation of grid cols, usually better to stick to 3rds
            case '1/3': return 'col-span-1';
            default: return 'col-span-3';
        }
    };

    return (
        <div className="relative min-h-screen">
            {/* Header / Toolbar */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Layout size={20} />
                    لوحة التحكم
                </h2>
                <div className="flex gap-3">
                    {isEditing ? (
                        <>
                            <div className="bg-white dark:bg-gray-800 shadow-xl border border-gray-200 dark:border-gray-700 rounded-lg p-1.5 flex gap-2 absolute top-16 left-6 z-50 animate-in fade-in slide-in-from-top-4">
                                <button onClick={() => addWidget('sticky_note')} className="flex items-center gap-2 px-3 py-2 text-xs font-bold hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-yellow-600">
                                    <StickyIcon size={16} /> ملاحظة
                                </button>
                                <button onClick={() => addWidget('todo_list')} className="flex items-center gap-2 px-3 py-2 text-xs font-bold hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-violet-600">
                                    <ListTodo size={16} /> مهام
                                </button>
                            </div>

                            <button
                                onClick={() => setIsEditing(false)}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold shadow-lg shadow-green-200 dark:shadow-none transition-all"
                            >
                                <Check size={16} /> حفظ الترتيب
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-bold transition-all"
                        >
                            <Edit2 size={16} /> تعديل اللوحة
                        </button>
                    )}
                </div>
            </div>

            {/* Grid Area */}
            {/* 
               Note: Framer Motion Reorder is designed for lists (1D). 
               Direct 2D Grid reordering is complex without a library like React-Grid-Layout.
               For this implementation, we will use a responsive Flex/Grid hybrid where items are in a Reorder.Group 
               which creates a flowable list. It acts like a masonry or wrapping grid.
            */}
            <Reorder.Group
                axis="y"
                values={widgets}
                onReorder={saveLayout}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
                as="div"
            >
                {widgets.map(widget => (
                    <Reorder.Item
                        key={widget.id}
                        value={widget}
                        drag={isEditing}
                        dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }} // Limit free drag, prefer list reorder feel
                        dragElastic={0.1}
                        className={`${getWidthClass(widget.width)} relative group`}
                    >
                        {isEditing && (
                            <div className="absolute inset-0 bg-violet-500/5 border-2 border-violet-500 border-dashed rounded-2xl z-20 pointer-events-none"></div>
                        )}

                        <div className={`h-full ${isEditing ? 'cursor-move select-none' : ''}`}>
                            {/* Edit Handles */}
                            {isEditing && (
                                <div className="absolute top-2 left-2 z-30 flex gap-1">
                                    <motion.div whileHover={{ scale: 1.1 }} className="p-1.5 bg-white shadow-md rounded-lg cursor-grab active:cursor-grabbing text-gray-500">
                                        <GripVertical size={14} />
                                    </motion.div>
                                    <button
                                        onClick={() => removeWidget(widget.id)}
                                        className="p-1.5 bg-white hover:bg-red-50 text-gray-400 hover:text-red-500 shadow-md rounded-lg"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            )}

                            {renderWidgetContent(widget)}
                        </div>
                    </Reorder.Item>
                ))}
            </Reorder.Group>

            {widgets.length === 0 && (
                <div className="text-center py-20 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                    لوحة التحكم فارغة. اضغط على "تعديل اللوحة" لإضافة عناصر.
                </div>
            )}
        </div>
    );
};
