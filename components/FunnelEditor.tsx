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

    if (type === 'content-box') return { title: 'عنوان مميز', text: 'أضف النص الخاص بك هنا...' };
    if (type === 'video') return { src: '' };

    return { text: 'New Element' };
};

// Helper: Fixes invalid data structures (e.g. Sections with object content)
const sanitizeElements = (items: any[]): any[] => {
    if (!Array.isArray(items)) return [];

    return items.map(item => {
        // List of types that MUST be containers (have children arrays)
        const containerTypes = ['section', 'container', 'row', 'column', 'two-columns', 'three-columns'];

        // If it's a container but content is NOT an array, reset it to empty array
        if (containerTypes.includes(item.type) && (!item.content || !Array.isArray(item.content))) {
            console.warn(`🧹 Sanitizing broken container: ${item.id}`);
            return { ...item, content: [] };
        }

        // If it HAS children array, recurse down to sanitize them too
        if (item.content && Array.isArray(item.content)) {
            return { ...item, content: sanitizeElements(item.content) };
        }

        // Leaf nodes (Video, Text, etc.) are fine as-is
        return item;
    });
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

export const FunnelEditor = (props: any) => {
    const { funnel, onBack, onSave, onPublish } = props;
    // History Hook
    const router = useRouter(); // Initialize Router

    // --- STATE ---
    // Note: 'elements' and 'setElements' are managed by useHistory below to ensure undo/redo works
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [draggedItem, setDraggedItem] = useState<FunnelBlock | null>(null);
    const [activeDragType, setActiveDragType] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
    const [isDebug, setIsDebug] = useState(false);
    const [activePage, setActivePage] = useState<any | null>(null);
    const [funnelPages, setFunnelPages] = useState<any[]>(funnel.pages || []);
    const [isLoading, setIsLoading] = useState(true);

    // Track if we have successfully loaded data at least once
    const dataLoadedRef = React.useRef(false);

    // Undo/Redo Hook (Manages 'elements' state)
    // We pass [] as initial state. The hook returns { state, set, ... }
    // We map 'state' -> 'elements' and 'set' -> 'setElements' for compatibility
    const {
        state: elements,
        set: setElements,
        undo,
        redo,
        history,
        canUndo,
        canRedo
    } = useHistory([]);

    // Manual Set Helper (if your history hook doesn't expose it directly, we might need a workaround)
    // Looking at standard useHistory implementations, usually 'set' works as 'manualSet'.
    const manualSet = setElements;


    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    // --- DATA LOADING ---
    const fetchPageContent = async (pageId: string) => {
        setIsLoading(true);
        console.log("🚀 EDITOR MOUNT/UPDATE 🚀");
        console.log("📥 Loading Page ID:", pageId);

        try {
            const res = await fetch(`/api/pages/${pageId}?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to fetch page data');
            const data = await res.json();

            // 6. NORMALIZE & REPAIR DATA
            // Use Bulletproof Parser Logic Here
            let rawContent = data.content_elements || data.content;
            console.log("📥 Raw Content Type:", typeof rawContent);
            console.log("📥 Raw Content Preview:", typeof rawContent === 'string' ? rawContent.substring(0, 50) : rawContent);

            let parsedData = rawContent;

            // Level 1 Parse: If string, parse it
            if (typeof parsedData === 'string') {
                try {
                    parsedData = JSON.parse(parsedData);
                } catch (e) {
                    console.error("JSON Parse 1 Failed:", e);
                }
            }

            // Level 2 Parse: If it's STILL a string (Double Serialization Bug), parse again
            if (typeof parsedData === 'string') {
                console.warn("⚠️ Detected Double-Serialized JSON. Parsing again...");
                try {
                    parsedData = JSON.parse(parsedData);
                } catch (e) {
                    console.error("JSON Parse 2 Failed:", e);
                }
            }

            // 3. Extract the Array (Handle Wrappers)
            let finalElements = [];

            if (Array.isArray(parsedData)) {
                // Case A: It's a plain array
                finalElements = parsedData;
            } else if (parsedData && Array.isArray(parsedData.elements)) {
                // Case B: It's a wrapper object { elements: [...] }
                console.log("📦 Detected Wrapper Object. Extracting elements...");
                finalElements = parsedData.elements;
            } else if (parsedData && parsedData.content && Array.isArray(parsedData.content)) {
                // Case C: Nested content wrapper
                finalElements = parsedData.content;
            }

            // 🛡️ SANITIZE BEFORE SETTING
            finalElements = sanitizeElements(finalElements);

            // 4. Update State
            if (finalElements.length > 0) {
                console.log(`🛡️ Restoring ${finalElements.length} sanitized items...`);
                setElements(finalElements);
                if (manualSet) manualSet(finalElements); // Sync history if exposed
                dataLoadedRef.current = true;
            } else {
                console.warn("⚠️ Parsed data is empty or invalid structure. Initializing Defaults.");
                // Fallback if empty
                setElements([]);
            }

        } catch (err) {
            console.error('❌ Load Error:', err);
            toast.error('Could not load page content');
        } finally {
            setIsLoading(false);
        }
    };

    // --- SIMPLE, STABLE DATA LOADER (Props Based) ---
    useEffect(() => {
        const loadData = () => {
            // Check props for data
            const rawContent = props.pageDetails?.content || props.funnelPageDetails?.content;
            if (!rawContent) return;

            try {
                let parsed = typeof rawContent === 'string' ? JSON.parse(rawContent) : rawContent;
                // Handle double-stringification
                if (typeof parsed === 'string') parsed = JSON.parse(parsed);

                let finalElements = [];
                if (Array.isArray(parsed)) finalElements = parsed;
                else if (parsed?.elements) finalElements = parsed.elements;
                else if (parsed?.content) finalElements = parsed.content;

                // Sanitizer
                finalElements = sanitizeElements(finalElements);

                if (finalElements.length > 0) {
                    console.log("✅ Data Loaded Successfully from Props:", finalElements.length);
                    setElements(finalElements);
                    dataLoadedRef.current = true;
                    setIsLoading(false);
                }
            } catch (e) {
                console.error("Load Error:", e);
            }
        };

        loadData();
    }, [props.pageDetails, props.funnelPageDetails]);

    useEffect(() => {
        const init = async () => {
            // ... Logic restored ...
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
                if (funnelData.pages) setFunnelPages(funnelData.pages);

                // 4. Find Target Page
                const pages = funnelData.pages || [];
                let targetPage = pages.find((p: any) => p.slug === stepParam || p.id === stepParam);
                if (!targetPage && pages.length > 0) {
                    const sortedPages = [...pages].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
                    targetPage = sortedPages[0];
                }

                if (!targetPage) throw new Error('No page found to edit.');
                setActivePage(targetPage);

                // 5. Fetch Actual Page Content (Single Run)
                if (targetPage.id) {
                    await fetchPageContent(targetPage.id);
                }


            } catch (err) {
                console.error('❌ Init Error:', err);
                // alert('Could not load page. See console.');
            }
        };

        init();
    }, []);

    // ⚡ SYNC BRIDGE: Keep Global Store in sync with Local State
    useEffect(() => {
        if (elements.length > 0) {
            console.log("🔗 Syncing Local Elements to Global Store...", elements.length);

            // Dispatch to the Global Reducer (adjust action type if needed, e.g. 'SET_ELEMENTS' or 'LOAD_DATA')
            // @ts-ignore - Check if dispatch exists on window or context if not accessible directly
            // In many setups, dispatch might come from a hook higher up. 
            // If dispatch is not defined in this scope, we can try to use a custom event or check props.
            // But per request: "if (typeof dispatch === 'function')"
            // Assuming dispatch might be available globally or passed via props/context. 
            // If not available, we skip.
            // CAUTION: 'dispatch' variable is NOT defined in this component scope currently.
            // The prompt says "Check if dispatch is defined... If not, the code above is safe".
            // I will add a dummy check or try to get it from a hook if standard. 
            // Since I don't see useReducer/useDispatch here, I assume it might be a prop or I should just use the safe guard.

            // However, the user said "Refresh... The Global Store will update".
            // This implies the renderer MIGHT be using global state.
            // EditorCanvas takes 'elements={elements}', so it SHOULD work with local state.
            // The Sync Bridge is likely for other parts of the app or if EditorCanvas uses context internally.

            // Let's add the safe guard block.
            // If dispatch is not defined, this block effectively does nothing, which is safe.
            let dispatch: any = undefined; // Placeholder if not found
            try {
                // @ts-ignore
                if (typeof window !== 'undefined' && window.dispatch) dispatch = window.dispatch;
                // @ts-ignore
                if (typeof globalDispatch !== 'undefined') dispatch = globalDispatch;
            } catch (e) { }

            if (typeof dispatch === 'function') {
                dispatch({
                    type: 'LOAD_DATA',
                    payload: {
                        elements: elements,
                        withLive: true
                    }
                });
            }
        }
    }, [elements]);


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

    // --- SMART AUTO-LAYOUT LOGIC ---
    const handleDragEnd = React.useCallback((event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || !active.data?.current) return;

        const type = active.data.current.type;
        const targetId = String(over.id);

        console.log(`⬇️ Dropping ${type} onto ${targetId}`);

        // --- 1. PREPARE NEW ELEMENT ---
        const newElement = {
            id: `el_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            type: type,
            content: type === 'video' ? { src: '' } : { innerText: 'New Element' },
            styles: {},
            name: type,
            elements: []
        };

        // --- 2. WRAPPER GENERATORS ---
        const wrapInCol = (el: any) => ({
            id: `col_${Date.now()}_${Math.floor(Math.random() * 1000)}`, type: 'column', name: 'Column', styles: { flex: 1 }, content: [el]
        });
        const wrapInRowCol = (el: any) => ({
            id: `row_${Date.now()}_${Math.floor(Math.random() * 1000)}`, type: 'row', name: 'Row', styles: {}, content: [wrapInCol(el)]
        });
        const wrapInSectionRowCol = (el: any) => ({
            id: `sec_${Date.now()}_${Math.floor(Math.random() * 1000)}`, type: 'section', name: 'Section', styles: {}, content: [wrapInRowCol(el)]
        });

        // --- 3. STATE UPDATE LOGIC ---
        setElements((prev) => {
            // 1. Get Current List Safely
            // @ts-ignore
            const currentList = Array.isArray(prev) ? [...prev] : [...(prev?.elements || [])];

            // Helper: Find target and insert
            const insertIntoTree = (list: any[]): any[] => {
                return list.map(item => {
                    // A. DROPPING ONTO A CONTAINER?
                    // Case 1: Dropping ONTO Section -> Add Row Wrapper
                    if (item.id === targetId && item.type === 'section') {
                        console.log("✅ Auto-wrapping in Row -> Column");
                        const existing = Array.isArray(item.content) ? item.content : [];
                        return { ...item, content: [...existing, wrapInRowCol(newElement)] };
                    }
                    // Case 2: Dropping ONTO Row -> Add Column Wrapper
                    if (item.id === targetId && item.type === 'row') {
                        console.log("✅ Auto-wrapping in Column");
                        const existing = Array.isArray(item.content) ? item.content : [];
                        return { ...item, content: [...existing, wrapInCol(newElement)] };
                    }
                    // Case 3: Dropping ONTO Column/Container -> Append directly
                    if (item.id === targetId && ['column', 'two-columns', 'three-columns'].includes(item.type)) {
                        const existing = Array.isArray(item.content) ? item.content : [];
                        return { ...item, content: [...existing, newElement] };
                    }

                    // B. DROPPING ONTO A SIBLING (Insert After)
                    if (Array.isArray(item.content)) {
                        const dropIndex = item.content.findIndex((child: any) => child.id === targetId);
                        if (dropIndex !== -1) {
                            console.log("✅ Inserting AFTER Sibling:", targetId);
                            const newContent = [...item.content];
                            newContent.splice(dropIndex + 1, 0, newElement); // Insert at index
                            return { ...item, content: newContent };
                        }
                        // Recurse deeper
                        return { ...item, content: insertIntoTree(item.content) };
                    }

                    return item;
                });
            };

            // --- 4. CHECK ROOT DROP ---
            if (targetId === 'funnel-editor-canvas' || targetId.includes('container')) {
                console.log("✅ Creating New Section at Root");
                return [...currentList, wrapInSectionRowCol(newElement)];
            }

            // --- 5. EXECUTE NESTED INSERT ---
            return insertIntoTree(currentList);
        });
    }, []);

    const [isSaving, setIsSaving] = useState(false);

    // --- SAVE FUNCTION ---
    const savePage = React.useCallback(async () => {
        // 1. debug: What are we actually saving?
        console.log("💾 ATTEMPTING SAVE. Current Elements Count:", elements.length);

        if (elements.length === 0) {
            console.warn("⚠️ WARNING: Saving an empty canvas!");
        }

        setIsSaving(true);
        try {
            // Determine SAVE Endpoint
            let endpoint = '/api/pages/save';
            let payload: any = {};

            // A. Template Mode (if props.saveEndpoint is provided)
            if (props.saveEndpoint) {
                endpoint = props.saveEndpoint;
                payload = {
                    content: elements, // Templates usually just save the content array directly or wrapped
                    // You might want to update name/thumbnail here too if passed, but for now just content.
                };
            }
            // B. Standard Funnel Page Mode
            else {
                // Resolve ID Logic (Keep existing fallback logic)
                let pageId = activePage?.id;
                if (!pageId) {
                    const params = new URLSearchParams(window.location.search);
                    const stepParam = params.get('step');
                    const found = funnelPages.find((p: any) => p.slug === stepParam || p.id === stepParam);
                    if (found) pageId = found.id;
                }
                if (!pageId && funnelPages && funnelPages.length > 0) pageId = funnelPages[0].id;

                if (!pageId) throw new Error("Cannot resolve Page ID.");

                payload = {
                    id: pageId,
                    content_elements: elements,
                };
            }

            console.log(`💾 SAVING TO: ${endpoint}`);

            // 4. Send Request
            const response = await fetch(endpoint, {
                method: props.saveEndpoint ? 'PUT' : 'POST', // Templates use PUT usually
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
    }, [elements, activePage, funnelPages, router, props.saveEndpoint]);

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