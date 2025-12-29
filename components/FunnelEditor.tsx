'use client';
import React, { useState, useEffect } from 'react';
import { DndContext, useSensor, useSensors, PointerSensor, DragOverlay, DragEndEvent, DragStartEvent, pointerWithin } from '@dnd-kit/core';
import Sidebar from './editor/Sidebar';
import { EditorCanvas } from './editor/EditorCanvas';
import { PropertiesPanel } from './editor/PropertiesPanel';
import { FunnelBlock } from '../types';
import { useHistory } from './editor/hooks/useHistory';
import { TopNavigation } from './editor/TopNavigation';

// --- HELPERS ---

const getInitialContent = (type: string) => {
    if (type === 'row-1') return { col1: [] };
    if (type === 'row-2') return { col1: [], col2: [] };
    if (type === 'row-3') return { col1: [], col2: [], col3: [] };
    if (type === 'section' || type === 'container') return [];

    if (type === 'html') return '';
    if (type === 'countdown') return { date: new Date().toISOString() };
    if (type === 'faq') return [{ q: 'السؤال الأول؟', a: 'الإجابة هنا...' }];
    if (type === 'content-box') return { title: 'عنوان مميز', text: 'أضف النص الخاص بك هنا...' };

    return { text: 'New Element' };
};

const findAndRemoveItem = (nodes: FunnelBlock[], itemId: string): { nodes: FunnelBlock[], item: FunnelBlock | null } => {
    let foundItem: FunnelBlock | null = null;

    const newNodes = nodes.reduce((acc: FunnelBlock[], node) => {
        if (node.id === itemId) {
            foundItem = node;
            return acc; // Skip this item (removing it)
        }

        // Recurse children
        if (Array.isArray(node.content)) {
            const result = findAndRemoveItem(node.content, itemId);
            if (result.item) foundItem = result.item;
            return [...acc, { ...node, content: result.nodes }];
        }

        // Recurse columns
        if (node.content && typeof node.content === 'object') {
            const newContent: any = { ...node.content };
            Object.keys(newContent).forEach(key => {
                if (Array.isArray(newContent[key])) {
                    const result = findAndRemoveItem(newContent[key], itemId);
                    if (result.item) foundItem = result.item;
                    newContent[key] = result.nodes;
                }
            });
            return [...acc, { ...node, content: newContent }];
        }

        return [...acc, node];
    }, []);
    return { nodes: newNodes, item: foundItem };
};

const addElementToDeepTree = (nodes: FunnelBlock[], targetId: string, newItem: FunnelBlock): FunnelBlock[] => {
    // 1. SEARCH CURRENT LEVEL (Sibling Check)
    const targetIndex = nodes.findIndex(n => n.id === targetId);

    if (targetIndex !== -1) {
        const targetNode = nodes[targetIndex];

        // Only insert sibling if it's NOT a container we want to drop INTO (like Section).
        // Rows are treated as siblings (insert after row) because we drop into their Columns, not the Row itself.
        if (targetNode.type !== 'section' && targetNode.type !== 'container') {
            const newNodes = [...nodes];
            newNodes.splice(targetIndex + 1, 0, newItem);
            return newNodes;
        }
    }

    // 2. SEARCH DEEPER (Recursion)
    return nodes.map((node) => {
        // A. Append to Section (Container)
        if (node.id === targetId && Array.isArray(node.content)) {
            return { ...node, content: [...node.content, newItem] };
        }

        // B. Column Check
        if (targetId.includes(node.id) && targetId.includes('-col')) {
            const parts = targetId.split(/-col(?=[^-]*$)/);
            if (parts.length >= 2) {
                const colSuffix = parts[1];
                const currentCols: any = node.content || {};

                let actualKey = colSuffix;
                if (!actualKey.startsWith('col')) actualKey = 'col' + actualKey;

                return {
                    ...node,
                    content: { ...currentCols, [actualKey]: [...(currentCols[actualKey] || []), newItem] }
                };
            }
        }

        // C. Recurse Array
        if (Array.isArray(node.content)) {
            return { ...node, content: addElementToDeepTree(node.content, targetId, newItem) };
        }

        // D. Recurse Object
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

const findElementRecursive = (nodes: any[], id: string): any | undefined => {
    // 🛑 1. Guard: If nodes is not an array, stop immediately.
    if (!nodes || !Array.isArray(nodes)) return undefined;

    for (const node of nodes) {
        // Found it?
        if (node.id === id) return node;

        // 🔎 2. Search Children (Recursive)
        // Path A: Content is an Array (e.g. Sections)
        if (Array.isArray(node.content)) {
            const found = findElementRecursive(node.content, id);
            if (found) return found;
        }
        // Path B: Content is an Object (e.g. Rows with Columns)
        else if (node.content && typeof node.content === 'object') {
            // Loop through keys (col1, col2...)
            for (const key of Object.keys(node.content)) {
                const columnItems = (node.content as any)[key];
                // Only recurse if this column is actually an array
                if (Array.isArray(columnItems)) {
                    const found = findElementRecursive(columnItems, id);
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
    const {
        state: elements,
        set: setElements,
        undo,
        redo,
        canUndo,
        canRedo
    } = useHistory<FunnelBlock[]>(Array.isArray(funnel?.content) ? funnel.content : []);

    const [isLoading, setIsLoading] = useState(true);
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [activeDragType, setActiveDragType] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
    const [isDebug, setIsDebug] = useState(false);

    // Debug Logger
    useEffect(() => {
        if (isDebug) {
            console.log('🐞 Incoming Data:', elements);
        }
    }, [elements, isDebug]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    useEffect(() => {
        const loadContent = async () => {
            try {
                // 1. Get Funnel ID from URL
                const pathSegments = window.location.pathname.split('/');
                const editorIndex = pathSegments.indexOf('editor');
                const funnelId = editorIndex > -1 ? pathSegments[editorIndex - 1] : pathSegments[pathSegments.length - 2];

                if (!funnelId) {
                    console.warn('No Funnel ID found in URL');
                    setIsLoading(false);
                    return;
                }

                // 2. Get Step from Query
                const params = new URLSearchParams(window.location.search);
                const stepParam = params.get('step');

                // 3. Fetch Funnel Structure
                const funnelRes = await fetch(`/api/funnels/${funnelId}`);
                if (!funnelRes.ok) throw new Error('Failed to load funnel structure');
                const funnelData = await funnelRes.json();

                // 4. Resolve Target Page
                const pages = funnelData.pages || [];
                let targetPage;
                if (stepParam) {
                    // Match by direct ID, path, or slug (if applicable)
                    // Note: API returns path, not slug explicitly, but path usually == slug
                    targetPage = pages.find((p: any) => p.path === stepParam || p.id === stepParam);
                }

                // Fallback to first page if no step or step not found
                if (!targetPage && pages.length > 0) {
                    targetPage = pages[0];
                    console.log('⚠️ Step not found or not provided, falling back to first page:', targetPage.name);
                }

                if (!targetPage) {
                    console.error('❌ No pages found in this funnel');
                    setIsLoading(false);
                    return;
                }

                console.log('📄 Loading Page Content For:', targetPage.id);

                // 5. Fetch Content
                const res = await fetch(`/api/pages/${targetPage.id}`);
                if (!res.ok) throw new Error('Failed to fetch page data');

                const data = await res.json();
                console.log('Raw DB Data:', data.content_elements || data.content);

                const normalizeData = (dbData: any) => {
                    let content = dbData;
                    if (typeof content === 'string') {
                        try {
                            content = JSON.parse(content);
                        } catch (e) {
                            console.error('JSON Parse Failed:', e);
                            content = null;
                        }
                    }

                    if (Array.isArray(content) && content.length > 0) {
                        return content;
                    }

                    // Fallback / Empty State
                    console.log('⚠️ Data empty or invalid, initializing default template.');
                    return [
                        {
                            id: `sec_${Date.now()}`,
                            type: 'section',
                            content: [
                                {
                                    id: `row_${Date.now()}`,
                                    type: 'row-1',
                                    content: {
                                        col1: [
                                            {
                                                id: `el_head_${Date.now()}`,
                                                type: 'headline',
                                                content: { text: 'Start Building Here' },
                                                style: { textAlign: 'center', color: '#1e293b' }
                                            }
                                        ]
                                    },
                                    style: { padding: '10px' }
                                }
                            ],
                            style: { padding: '40px', backgroundColor: '#ffffff', minHeight: '200px' }
                        }
                    ];
                };

                const validElements = normalizeData(data.content_elements || data.content);
                setElements(validElements);
            } catch (err) {
                console.error('❌ Load Error:', err);
                // Optional: Show error toast here
            } finally {
                setIsLoading(false);
            }
        };

        loadContent();
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                undo();
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) {
                e.preventDefault();
                redo();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo, redo]);

    const handleDragStart = (event: DragStartEvent) => {
        const currentData = event.active.data.current;
        setActiveDragType(currentData?.type || null);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over || !over.id) {
            console.log('Drop cancelled: Mouse is outside valid zone.');
            setActiveDragType(null);
            return;
        }

        setActiveDragType(null);

        // --- REORDER EXISTING ITEM ---
        if (active.data.current?.isExisting) {
            const { nodes: cleanedTree, item } = findAndRemoveItem(elements, active.id as string);

            if (!item) return;

            if (over.id === 'editor-canvas') {
                if (item.type.startsWith('row')) {
                    const autoSection: FunnelBlock = {
                        id: `sec_${Date.now()}`,
                        type: 'section',
                        content: [item],
                        style: { padding: '20px', backgroundColor: '#ffffff' }
                    };
                    setElements([...cleanedTree, autoSection]);
                } else {
                    setElements([...cleanedTree, item]);
                }
            } else {
                setElements(addElementToDeepTree(cleanedTree, over.id as string, item));
            }
            setTimeout(() => setSelectedElementId(item.id), 50);
            return;
        }

        // --- ADD NEW ITEM ---
        const type = active.data.current?.type;
        const newItem: FunnelBlock = {
            id: type === 'section' ? `sec_${Date.now()}` : type.startsWith('row') ? `row_${Date.now()}` : `el_${Date.now()}`,
            type: type as any,
            content: getInitialContent(type),
            style: type === 'section' ? { padding: '20px', backgroundColor: '#ffffff' } : {}
        };

        // 1. If dropping on main canvas (Root)
        if (over.id === 'editor-canvas') {

            // A. Dropping a Section? (No wrapping needed)
            if (newItem.type === 'section') {
                setElements((prev) => [...prev, newItem]);
                setTimeout(() => setSelectedElementId(newItem.id), 50);
                return;
            }

            // B. Dropping a Row? (Wrap in Section)
            if (newItem.type.startsWith('row')) {
                const autoSection: FunnelBlock = {
                    id: `sec_${Date.now()}`,
                    type: 'section',
                    content: [newItem],
                    style: { padding: '20px', backgroundColor: '#ffffff' }
                };
                setElements((prev) => [...prev, autoSection]);
                setTimeout(() => setSelectedElementId(newItem.id), 50);
                return;
            }

            // C. Dropping an ELEMENT (Text, Countdown, FAQ, etc.)?
            // Wrap in Section -> Row -> Column
            const autoRow: FunnelBlock = {
                id: `row_${Date.now()}`,
                type: 'row-1',
                content: { col1: [newItem] },
                style: { padding: '10px' }
            };

            const autoSection: FunnelBlock = {
                id: `sec_${Date.now()}_wrapper`,
                type: 'section',
                content: [autoRow],
                style: { padding: '20px', backgroundColor: '#ffffff' }
            };

            setElements((prev) => [...prev, autoSection]);
            setTimeout(() => setSelectedElementId(newItem.id), 50);
            return;
        }

        setElements((prev) => addElementToDeepTree(prev, over.id as string, newItem));

        setTimeout(() => setSelectedElementId(newItem.id), 50);
    };

    const [isSaving, setIsSaving] = useState(false);

    const savePage = async () => {
        setIsSaving(true);
        try {
            // 1. Get ID
            // 🟢 FIX: Find 'editor' in the path and get the segment BEFORE it
            const pathSegments = window.location.pathname.split('/');
            const editorIndex = pathSegments.indexOf('editor');
            const pageId = editorIndex > -1 ? pathSegments[editorIndex - 1] : pathSegments[pathSegments.length - 2];

            console.log('🔍 Extracted Page ID:', pageId); // Check this in console!

            if (!pageId || pageId.length < 5) {
                alert('Error: Invalid Page ID in URL. Please use a real UUID.');
                return;
            }

            // 2. Prepare Payload
            const payload = {
                id: pageId,
                content_elements: elements, // Matches DB Schema
            };

            // 3. Send
            const response = await fetch('/api/pages/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            // 🟢 FIX: Handle non-JSON responses (like 500 or 404 HTML pages)
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || 'Failed to save');
                console.log('✅ Save Result:', result);
                alert('تم الحفظ بنجاح! (Saved)');
            } else {
                const text = await response.text();
                console.error('❌ Server Error (Non-JSON):', text);
                alert('Server Error: Check Console for details. (likely invalid ID)');
            }
        } catch (error: any) {
            console.error('Save Error:', error);
            alert(`Error Saving: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const selectedElement = findElementRecursive(elements, selectedElementId || '');

    if (isLoading) {
        return (
            <div className='flex h-screen w-full items-center justify-center bg-slate-50'>
                <div className='flex flex-col items-center gap-4'>
                    <div className='w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin'></div>
                    <p className='text-sm font-bold text-slate-500'>جاري تحميل الصفحة... (Loading)</p>
                </div>
            </div>
        );
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={pointerWithin}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="flex flex-col h-screen bg-slate-100 text-right font-sans" dir="rtl">
                <TopNavigation
                    onBack={onBack}
                    onSave={savePage}
                    isSaving={isSaving}
                    onUndo={undo}
                    onRedo={redo}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    viewMode={viewMode}
                    onChangeView={setViewMode}
                />

                <div className="flex-1 flex overflow-hidden">
                    <Sidebar />
                    <div className="flex-1 overflow-auto p-12 flex justify-center bg-slate-100/50 custom-scrollbar" onClick={() => setSelectedElementId(null)}>
                        <div className="w-full h-full flex justify-center" onClick={e => e.stopPropagation()}>
                            <EditorCanvas
                                viewMode={viewMode}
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
                                onUpdate={(updates: any) => setElements(prev => updateElementRecursive(prev, selectedElementId!, updates))}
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

            {/* Debug Tools */}
            <button
                onClick={() => setIsDebug(!isDebug)}
                className="fixed bottom-4 left-4 z-50 px-3 py-1 bg-red-900/80 text-white text-xs rounded-full shadow-lg hover:bg-red-800 transition-all font-bold backdrop-blur-sm"
            >
                🪲 وضع التصحيح
            </button>

            {isDebug && (
                <div className="fixed top-20 left-4 w-[400px] max-h-[80vh] bg-black/90 text-green-400 p-4 rounded-xl shadow-2xl overflow-auto z-50 text-xs font-mono text-left border border-gray-700" dir="ltr">
                    <div className="flex justify-between items-center mb-2 border-b border-gray-700 pb-2 sticky top-0 bg-black/90 pt-2">
                        <span className="font-bold text-white">🪲 Funnel Data State</span>
                        <button onClick={() => setIsDebug(false)} className="text-gray-400 hover:text-white">✕</button>
                    </div>
                    <div className="mb-4">
                        <span className="text-gray-500">Total Elements:</span> <span className="text-yellow-400">{elements.length}</span>
                    </div>
                    <pre className="whitespace-pre-wrap break-all">{JSON.stringify(elements, null, 2)}</pre>
                </div>
            )}
        </DndContext>
    );
};
