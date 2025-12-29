'use client';
import React, { useState } from 'react';
import { DndContext, useSensor, useSensors, PointerSensor, DragOverlay, DragEndEvent, DragStartEvent, closestCorners, pointerWithin, rectIntersection } from '@dnd-kit/core';
import { ArrowRight, Save, Monitor, Smartphone, Tablet, ExternalLink } from 'lucide-react';
import Sidebar from './editor/Sidebar';
import { EditorCanvas } from './editor/EditorCanvas';
import { PropertiesPanel } from './editor/PropertiesPanel';
import { FunnelBlock } from '../types';

// --- HELPERS ---

const getInitialContent = (type: string) => {
    if (type === 'row-1') return { col1: [] };
    if (type === 'row-2') return { col1: [], col2: [] };
    if (type === 'row-3') return { col1: [], col2: [], col3: [] };
    if (type === 'section' || type === 'container') return [];
    return { text: 'New Element' };
};

const customCollisionDetection = (args: any) => {
    const pointerCollisions = pointerWithin(args);
    if (pointerCollisions.length > 0) return pointerCollisions;
    return closestCorners(args);
};

const addElementToDeepTree = (nodes: FunnelBlock[], targetId: string, newItem: FunnelBlock): FunnelBlock[] => {
    return nodes.map((node) => {
        if (node.id === targetId && Array.isArray(node.content)) {
            return { ...node, content: [...node.content, newItem] };
        }
        if (targetId.includes(node.id) && targetId.includes('-col')) {
            const parts = targetId.split(/-col(?=[^-]*$)/);
            if (parts.length >= 2) {
                const rowId = parts[0];
                const colSuffix = parts[1];
                if (node.id === rowId) {
                    const currentCols = node.content || {};
                    const actualKey = colSuffix.startsWith('col') ? colSuffix : `col${colSuffix}`;
                    const targetColList = currentCols[actualKey] || [];
                    return { ...node, content: { ...currentCols, [actualKey]: [...targetColList, newItem] } };
                }
            }
        }
        if (Array.isArray(node.content)) {
            return { ...node, content: addElementToDeepTree(node.content, targetId, newItem) };
        }
        if (node.content && typeof node.content === 'object') {
            const newContent: any = { ...node.content };
            Object.keys(newContent).forEach(key => {
                if (Array.isArray(newContent[key])) {
                    newContent[key] = addElementToDeepTree(newContent[key], targetId, newItem);
                }
            });
            return { ...node, content: newContent };
        }
        return node;
    });
};

const findElementRecursive = (items: FunnelBlock[], id: string): FunnelBlock | undefined => {
    for (const item of items) {
        if (item.id === id) return item;
        if (Array.isArray(item.content)) {
            const found = findElementRecursive(item.content, id);
            if (found) return found;
        }
        if (item.content && typeof item.content === 'object' && !Array.isArray(item.content)) {
            for (const colKey in item.content) {
                if (Array.isArray(item.content[colKey])) {
                    const found = findElementRecursive(item.content[colKey], id);
                    if (found) return found;
                }
            }
        }
    }
    return undefined;
};

const updateElementRecursive = (items: FunnelBlock[], id: string, updates: Partial<FunnelBlock>): FunnelBlock[] => {
    return items.map(item => {
        if (item.id === id) return { ...item, ...updates };
        if (Array.isArray(item.content)) {
            return { ...item, content: updateElementRecursive(item.content, id, updates) };
        }
        if (item.content && typeof item.content === 'object' && !Array.isArray(item.content)) {
            const newContent: any = { ...item.content };
            let hasChange = false;
            for (const colKey in item.content) {
                if (Array.isArray(item.content[colKey])) {
                    const newCol = updateElementRecursive(item.content[colKey], id, updates);
                    if (newCol !== item.content[colKey]) {
                        newContent[colKey] = newCol;
                        hasChange = true;
                    }
                }
            }
            if (hasChange) return { ...item, content: newContent };
        }
        return item;
    });
};

const deleteElementRecursive = (items: FunnelBlock[], id: string): FunnelBlock[] => {
    return items.filter(item => item.id !== id).map(item => {
        if (Array.isArray(item.content)) {
            return { ...item, content: deleteElementRecursive(item.content, id) };
        }
        if (item.content && typeof item.content === 'object' && !Array.isArray(item.content)) {
            const newContent: any = { ...item.content };
            for (const colKey in newContent) {
                if (Array.isArray(newContent[colKey])) {
                    newContent[colKey] = deleteElementRecursive(newContent[colKey], id);
                }
            }
            return { ...item, content: newContent };
        }
        return item;
    });
};

const duplicateElementRecursive = (items: FunnelBlock[], id: string): FunnelBlock[] => {
    // Helper to deeply clone and regenerate IDs
    const deepClone = (block: FunnelBlock): FunnelBlock => {
        const newId = block.type === 'section' ? `sec_${Date.now()}_${Math.random()}` : (block.type.startsWith('row') ? `row_${Date.now()}_${Math.random()}` : `el_${Date.now()}_${Math.random()}`);
        let newContent = block.content;

        if (Array.isArray(block.content)) {
            newContent = block.content.map(deepClone);
        } else if (block.content && typeof block.content === 'object') {
            const clonedContent: any = { ...block.content };
            for (const key in clonedContent) {
                if (Array.isArray(clonedContent[key])) {
                    clonedContent[key] = clonedContent[key].map(deepClone);
                }
            }
            newContent = clonedContent;
        }

        return { ...block, id: newId, content: newContent };
    };

    return items.reduce((acc: FunnelBlock[], item) => {
        // Deep Recursion First (Depth-First search for target)
        if (item.id === id) {
            acc.push(item);
            acc.push(deepClone(item));
        } else {
            let newItem = { ...item };
            let modified = false;

            if (Array.isArray(item.content)) {
                const newArr = duplicateElementRecursive(item.content, id);
                if (newArr !== item.content) {
                    newItem.content = newArr;
                    modified = true;
                }
            } else if (item.content && typeof item.content === 'object') {
                const newContent: any = { ...item.content };
                for (const key in newContent) {
                    if (Array.isArray(newContent[key])) {
                        const newCol = duplicateElementRecursive(newContent[key], id);
                        if (newCol !== newContent[key]) {
                            newContent[key] = newCol;
                            modified = true;
                        }
                    }
                }
                if (modified) newItem.content = newContent;
            }
            acc.push(newItem);
        }
        return acc;
    }, []);
};

// --- COMPONENT ---

export const FunnelEditor = ({ funnel, onBack, onSave, onPublish }: any) => {
    const [elements, setElements] = useState<FunnelBlock[]>([]);
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [activeDragType, setActiveDragType] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    const handleDragStart = (event: DragStartEvent) => {
        setActiveDragType(event.active.data.current?.type || null);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveDragType(null);
        if (!over) return;

        const type = active.data.current?.type;
        const newItem: FunnelBlock = {
            id: type === 'section' ? `sec_${Date.now()}` : type.startsWith('row') ? `row_${Date.now()}` : `el_${Date.now()}`,
            type: type as any,
            content: getInitialContent(type),
            style: type === 'section' ? { padding: '20px', backgroundColor: '#ffffff' } : {}
        };

        if (over.id === 'editor-canvas') {
            setElements((prev) => [...prev, newItem]);
            setSelectedElementId(newItem.id);
            return;
        }
        setElements((prev) => addElementToDeepTree(prev, over.id as string, newItem));
        setTimeout(() => setSelectedElementId(newItem.id), 50);
    };

    const selectedElement = findElementRecursive(elements, selectedElementId || '');

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={customCollisionDetection}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="flex flex-col h-screen bg-slate-100 text-right font-sans" dir="rtl">
                <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white z-40 shadow-sm relative flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded text-slate-500"><ArrowRight size={20} /></button>
                        <div className="flex gap-1">
                            <button className="p-2 rounded bg-purple-50 text-purple-600"><Monitor size={18} /></button>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => onSave(elements)} className="flex items-center gap-2 px-4 py-1.5 text-sm font-bold text-white bg-purple-600 rounded-md hover:bg-purple-700 shadow-sm transition-all hover:translate-y-px">
                            <Save size={16} /> <span>حفظ</span>
                        </button>
                    </div>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    <Sidebar />
                    <div className="flex-1 overflow-auto p-12 flex justify-center bg-slate-100/50 custom-scrollbar" onClick={() => setSelectedElementId(null)}>
                        <div className="w-full max-w-[1200px] min-h-[800px] bg-white shadow-lg transition-transform" onClick={e => e.stopPropagation()}>
                            <EditorCanvas
                                elements={elements}
                                onSelectElement={setSelectedElementId}
                                selectedId={selectedElementId}
                                onDeleteElement={(id: string) => {
                                    setElements(prev => deleteElementRecursive(prev, id));
                                    if (selectedElementId === id) setSelectedElementId(null);
                                }}
                                onUpdateElement={(id: string, updates: Partial<FunnelBlock>) => setElements(prev => updateElementRecursive(prev, id, updates))}
                                onDuplicateElement={(id: string) => setElements(prev => duplicateElementRecursive(prev, id))}
                            />
                        </div>
                    </div>
                    {selectedElement && (
                        <div className="w-80 bg-white border-r border-slate-200 shadow-xl z-30 slide-in-from-left duration-300">
                            <PropertiesPanel
                                element={selectedElement}
                                elementType={selectedElement.type as any}
                                onUpdate={(updates) => setElements(prev => updateElementRecursive(prev, selectedElementId!, updates))}
                                onClose={() => setSelectedElementId(null)}
                                onDelete={() => {
                                    setElements(prev => deleteElementRecursive(prev, selectedElementId!));
                                    setSelectedElementId(null);
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
            <DragOverlay>
                {activeDragType && <div className="px-4 py-2 bg-white border-2 border-purple-500 rounded font-bold shadow-xl rotate-2 opacity-90">{activeDragType}</div>}
            </DragOverlay>
        </DndContext>
    );
};
