'use client';
import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { DndContext, useSensor, useSensors, PointerSensor, DragOverlay, DragEndEvent, DragStartEvent, pointerWithin } from '@dnd-kit/core';
import { useRouter } from 'next/navigation';
import Sidebar from './editor/Sidebar';
import { EditorCanvas } from './editor/EditorCanvas';
import { PropertiesPanel } from './editor/PropertiesPanel';
import { FunnelBlock } from '../types';
import { useHistory } from './editor/hooks/useHistory';
import { TopNavigation } from './editor/TopNavigation';

// --- HELPERS (Keep existing logic) ---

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
            return acc;
        }

        if (Array.isArray(node.content)) {
            const result = findAndRemoveItem(node.content, itemId);
            if (result.item) foundItem = result.item;
            return [...acc, { ...node, content: result.nodes }];
        }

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
    const targetIndex = nodes.findIndex(n => n.id === targetId);

    if (targetIndex !== -1) {
        const targetNode = nodes[targetIndex];
        if (targetNode.type !== 'section' && targetNode.type !== 'container') {
            const newNodes = [...nodes];
            newNodes.splice(targetIndex + 1, 0, newItem);
            return newNodes;
        }
    }

    return nodes.map((node) => {
        if (node.id === targetId && Array.isArray(node.content)) {
            return { ...node, content: [...node.content, newItem] };
        }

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

const findElementRecursive = (nodes: any[], id: string): any | undefined => {
    if (!nodes || !Array.isArray(nodes)) return undefined;

    for (const node of nodes) {
        if (node.id === id) return node;

        if (Array.isArray(node.content)) {
            const found = findElementRecursive(node.content, id);
            if (found) return found;
        }
        else if (node.content && typeof node.content === 'object') {
            for (const key of Object.keys(node.content)) {
                const columnItems = (node.content as any)[key];
                if (Array.isArray(columnItems)) {
                    const found = findElementRecursive(columnItems, id);
                    if (found) return found;
                }
            }
        }
    }
    return undefined;
};

// Replace the existing updateElementRecursive function
const updateElementRecursive = (source: any, id: string, updates: any): any => {
    // 1. Sanitize Input
    if (!source) return source;

    // 2. Extract Array: Handle { elements: [...] } wrapper vs plain [...]
    let targetList = source;
    if (!Array.isArray(source) && source.elements && Array.isArray(source.elements)) {
        targetList = source.elements;
    }

    // 3. If still not an array (e.g., a single object leaf), return as-is
    if (!Array.isArray(targetList)) return source;

    // 4. Perform Update
    const newArray = targetList.map((element: any) => {
        // A. Match Found? Merge data
        if (String(element.id) === String(id)) {
            console.log(`✅ MATCH! Updated ${element.id}`);
            return {
                ...element,
                ...updates,
                content: {
                    ...(typeof element.content === 'object' ? element.content : {}),
                    ...(updates.content || {})
                },
                style: {
                    ...(element.style || {}),
                    ...(updates.style || {})
                }
            };
        }

        // B. Has Children Array? Recurse
        if (element.content && Array.isArray(element.content)) {
            // We recursively call using the content array.
            // Note: The recursive result must be assigned back to content.
            return {
                ...element,
                content: updateElementRecursive(element.content, id, updates),
            };
        }

        // C. Has Children Object (Rows)? Recurse keys
        if (element.content && typeof element.content === 'object') {
            const newContent: any = { ...element.content };
            let hasChange = false;
            Object.keys(newContent).forEach(key => {
                const val = newContent[key];
                if (Array.isArray(val)) {
                    const updatedVal = updateElementRecursive(val, id, updates);
                    if (updatedVal !== val) {
                        newContent[key] = updatedVal;
                        hasChange = true;
                    }
                }
            });
            if (hasChange) return { ...element, content: newContent };
        }

        // D. Return unchanged
        return element;
    });

    // 5. Preserve Wrapper Structure if needed
    if (!Array.isArray(source) && source.elements) {
        return { ...source, elements: newArray };
    }
    return newArray;
};

const deleteElementRecursive = (elements: any, id: string): FunnelBlock[] => {
    // 1. Handle Wrapper Object Case
    let targetArray = elements;
    if (!Array.isArray(elements) && elements?.elements && Array.isArray(elements.elements)) {
        console.log("⚠️ Detected Wrapper Object in Delete. Extracting array...");
        targetArray = elements.elements;
    }

    // 2. Safety Check
    if (!targetArray || !Array.isArray(targetArray)) return [];

    return targetArray.filter((item: any) => item.id !== id).map((item: any) => {
        // Recursive deletion in Array content
        if (Array.isArray(item.content)) {
            return { ...item, content: deleteElementRecursive(item.content, id) };
        }

        // Recursive deletion in Object content (Rows)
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

// --- MAIN COMPONENT ---

export const FunnelEditor = ({ funnel, onBack, onSave, onPublish }: any) => {
    // History Hook
    const {
        state: elements,
        set: setElements,
        undo,
        redo,
        canUndo,
        canRedo
    } = useHistory<FunnelBlock[]>([]);

    const router = useRouter(); // Initialize Router

    const [isLoading, setIsLoading] = useState(true);
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [activeDragType, setActiveDragType] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
    const [isDebug, setIsDebug] = useState(false);
    const [activePage, setActivePage] = useState<any>(null);
    const [funnelPages, setFunnelPages] = useState<any[]>(funnel?.pages || []);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    // --- DATA LOADING ---
    const fetchPageContent = async (pageId: string) => {
        setIsLoading(true);
        // Debug Log: What exactly did the server send us?
        console.log("🚀 EDITOR MOUNT/UPDATE 🚀");
        console.log("📥 Loading Page ID:", pageId);

        try {
            const res = await fetch(`/api/pages/${pageId}?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to fetch page data');
            const data = await res.json();

            console.log("📥 Loaded Content Raw:", data.content_elements || data.content);

            // 6. NORMALIZE & REPAIR DATA
            let rawContent = data.content_elements || data.content;

            // 1. Attempt Parse
            let parsed = rawContent;
            if (typeof rawContent === 'string') {
                try {
                    parsed = JSON.parse(rawContent);
                } catch (e) {
                    console.error('JSON Parse Failed, resetting content.');
                    parsed = null;
                }
            }

            // 2. Normalize Data (Handle Wrappers vs Arrays)
            let finalContent = [];
            if (Array.isArray(parsed)) {
                finalContent = parsed;
            } else if (parsed && parsed.elements && Array.isArray(parsed.elements)) {
                finalContent = parsed.elements; // Extract from wrapper
            } else {
                // Fallback if empty or invalid
                finalContent = [
                    {
                        id: "fallback-text",
                        type: "text",
                        content: { text: "⚠️ New Page (Empty)" },
                        style: { padding: "20px", textAlign: "center", color: "#666" }
                    }
                ];
            }

            // 3. Set State
            console.log("✅ Parsed Elements Count:", finalContent.length);
            setElements(finalContent);

        } catch (err) {
            console.error('❌ Load Error:', err);
            toast.error('Could not load page content');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const init = async () => {
            try {
                // 1. Get Funnel ID
                const pathSegments = window.location.pathname.split('/');
                const editorIndex = pathSegments.indexOf('editor');
                const funnelId = editorIndex > -1 ? pathSegments[editorIndex - 1] : pathSegments[pathSegments.length - 2];

                if (!funnelId) throw new Error('No Funnel ID found in URL');

                // 2. Get Step Name
                const params = new URLSearchParams(window.location.search);
                const stepParam = params.get('step');

                // 3. Fetch Funnel Manifest
                let funnelData = funnel;
                if (!funnelData) {
                    const funnelRes = await fetch(`/api/funnels/${funnelId}`);
                    if (!funnelRes.ok) throw new Error('Failed to load funnel structure');
                    funnelData = await funnelRes.json();
                }

                // Update local pages state
                if (funnelData.pages) {
                    setFunnelPages(funnelData.pages);
                }

                // 4. Find Target Page
                const pages = funnelData.pages || [];
                let targetPage = pages.find((p: any) => p.slug === stepParam || p.id === stepParam);

                // Fallback to first page (SORTED)
                if (!targetPage && pages.length > 0) {
                    // Sort by order ascending
                    const sortedPages = [...pages].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
                    targetPage = sortedPages[0];
                }

                if (!targetPage) throw new Error('No page found to edit.');

                setActivePage(targetPage);

                // --- HYDRATION STRATEGY ---
                // 1. Load from Props (Fast, but maybe stale)
                // If funnel.pages already has content (mapped in funnelService), use it immediately.
                if (targetPage.sections && Array.isArray(targetPage.sections) && targetPage.sections.length > 0) {
                    console.log("⚡ Hydrating from Props (Optimistic):", targetPage.sections.length, "items");
                    setElements(targetPage.sections);
                    setIsLoading(false); // Show immediately
                }

                // 2. THEN, force a fresh fetch from the DB (The Fix)
                // This ensures we get the latest saved state even if props are stale.
                await fetchPageContent(targetPage.id);

            } catch (err) {
                console.error('❌ Init Error:', err);
                // alert('Could not load page. See console.');
            }
        };

        init();
    }, []);

    const handlePageChange = async (pageId: string) => {
        const page = funnelPages.find(p => p.id === pageId);
        if (!page) return;

        // 1. Save current work? (Optional, maybe prompt user or auto-save)
        // For now, we switch immediately as requested.

        // 2. Set Active
        setActivePage(page);

        // 3. Update URL (Shallow)
        const params = new URLSearchParams(window.location.search);
        if (page.slug) params.set('step', page.slug);
        else params.set('step', page.id);

        window.history.pushState({}, '', `${window.location.pathname}?${params.toString()}`);

        // 4. Fetch
        await fetchPageContent(page.id);
    };

    // Keyboard Shortcuts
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

    // --- DRAG & DROP HANDLERS ---
    const handleDragStart = (event: DragStartEvent) => {
        const currentData = event.active.data.current;
        setActiveDragType(currentData?.type || null);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        console.log('🏁 Drag End:', { activeId: active.id, overId: over?.id, activeData: active.data.current });

        if (!over || !over.id) {
            console.log('🚫 Drop outside target.');
            setActiveDragType(null);
            return;
        }

        setActiveDragType(null);

        // REORDER EXISTING
        if (active.data.current?.isExisting) {
            console.log('🔄 Reordering existing item...');
            const { nodes: cleanedTree, item } = findAndRemoveItem(elements, active.id as string);
            if (!item) return;

            if (over.id === 'editor-canvas') {
                // Wrap rows in section if dropped on root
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

        // ADD NEW ITEM
        const type = active.data.current?.type;
        console.log('✨ Dropping NEW Item Type:', type);

        if (!type) {
            console.error('❌ No type found in active.data.current');
            return;
        }

        const newItem: FunnelBlock = {
            id: type === 'section' ? `sec_${Date.now()}` : type.startsWith('row') ? `row_${Date.now()}` : `el_${Date.now()}`,
            type: type as any,
            content: getInitialContent(type),
            style: type === 'section' ? { padding: '20px', backgroundColor: '#ffffff' } : {}
        };
        console.log('🛠️ Created Item:', newItem);

        const safeAdd = (prev: any, itemToAdd: FunnelBlock) => {
            // 1. If prev is null/undefined, start empty
            if (!prev) return [itemToAdd];

            // 2. If prev is already an array, use it
            if (Array.isArray(prev)) return [...prev, itemToAdd];

            // 3. If prev is a wrapper object (legacy fix), extract the array
            // @ts-ignore
            if (prev.elements && Array.isArray(prev.elements)) {
                // @ts-ignore
                return [...prev.elements, itemToAdd];
            }

            // 4. Fallback
            return [itemToAdd];
        };

        if (over.id === 'editor-canvas') {
            if (newItem.type === 'section') {
                setElements((prev) => safeAdd(prev, newItem));
            } else if (newItem.type.startsWith('row')) {
                const autoSection: FunnelBlock = {
                    id: `sec_${Date.now()}`,
                    type: 'section',
                    content: [newItem],
                    style: { padding: '20px', backgroundColor: '#ffffff' }
                };
                setElements((prev) => safeAdd(prev, autoSection));
            } else {
                // Auto-wrap elements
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
                setElements((prev) => safeAdd(prev, autoSection));
            }
        } else {
            setElements((prev) => {
                let safePrev: FunnelBlock[] = [];
                if (Array.isArray(prev)) safePrev = prev;
                // @ts-ignore
                else if (prev && prev.elements && Array.isArray(prev.elements)) safePrev = prev.elements;

                return addElementToDeepTree(safePrev, over.id as string, newItem);
            });
        }

        setTimeout(() => setSelectedElementId(newItem.id), 50);
    };

    const [isSaving, setIsSaving] = useState(false);

    // --- SAVE FUNCTION ---
    const savePage = React.useCallback(async () => {
        // 1. debug: What are we actually saving?
        console.log("💾 ATTEMPTING SAVE. Current Elements Count:", elements.length);
        console.log("💾 Payload Preview:", elements); // Helps decode wrapper issues

        if (elements.length === 0) {
            console.warn("⚠️ WARNING: Saving an empty canvas!");
        }

        setIsSaving(true);
        try {
            // 2. Resolve Page ID (Robust Lookup)
            let pageId = activePage?.id;

            // Fallback A: Check URL params if activePage is lost
            if (!pageId) {
                const params = new URLSearchParams(window.location.search);
                const stepParam = params.get('step');
                const found = funnelPages.find((p: any) => p.slug === stepParam || p.id === stepParam);
                if (found) pageId = found.id;
            }

            // Fallback B: Default to the first page in the funnel (Safe fallback)
            if (!pageId && funnelPages && funnelPages.length > 0) {
                console.warn("⚠️ Active Page ID missing. Defaulting to first page.");
                pageId = funnelPages[0].id;
            }

            if (!pageId) {
                console.error("❌ CRITICAL: Cannot resolve Page ID. Save aborted.");
                toast.error("Cannot save: Page ID missing.");
                return;
            }

            console.log("💾 SAVING TO ID:", pageId);
            console.log("💾 LOADED ID WAS:", activePage?.id);

            // 3. Prepare Payload
            const payload = {
                id: pageId,
                content_elements: elements,
            };

            // 4. Send Request (Server Action or API)
            const response = await fetch('/api/pages/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || 'Failed to save');

                toast.success('تم الحفظ بنجاح! (Saved)', {
                    position: 'top-center',
                    style: { background: '#10B981', color: '#fff', fontSize: '16px' }
                });
                console.log('✅ Save Success');

                // 5. CRITICAL: Force Router Refresh to clear cache
                router.refresh();

            } else {
                throw new Error('Server returned non-JSON error.');
            }
        } catch (error: any) {
            console.error('Save failed:', error);
            toast.error(`Error Saving: ${error.message}`, {
                position: 'top-center',
                style: { background: '#EF4444', color: '#fff' }
            });
        } finally {
            setIsSaving(false);
        }
    }, [elements, activePage, funnelPages, router]);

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
                    funnelPages={funnelPages}
                    activePage={activePage}
                    onChangePage={handlePageChange}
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
                                onUpdateElement={(id: string, updates: Partial<FunnelBlock>) => {
                                    // Direct State Access (Bypassing functional update)
                                    if (!elements) return;
                                    const newData = updateElementRecursive(elements, id, updates);
                                    setElements(newData);
                                }}
                                onDuplicateElement={(id: string) => setElements(prev => duplicateElementRecursive(prev, id))}
                            />
                        </div>
                    </div>
                    {selectedElement && (
                        <div className="w-80 bg-white border-r border-slate-200 shadow-xl z-30 slide-in-from-left duration-300">
                            <PropertiesPanel
                                element={selectedElement}
                                elementType={selectedElement.type as any}
                                onUpdate={(updates: any) => {
                                    // Direct State Access (Bypassing functional update)
                                    if (!elements) return;
                                    if (!selectedElementId) return;
                                    const newData = updateElementRecursive(elements, selectedElementId, updates);
                                    setElements(newData);
                                }}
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
            <Toaster richColors closeButton />
        </DndContext>
    );
};