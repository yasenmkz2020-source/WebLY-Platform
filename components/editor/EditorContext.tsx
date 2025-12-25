
import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { FunnelData, FunnelBlock, FunnelRow, FunnelSection, FunnelColumn } from '../types';

// Types
interface EditorState {
    funnel: FunnelData | null;
    activePageId: string;
    selectedElementId: string | null;
    selectedElementType: 'section' | 'row' | 'column' | 'block' | null;
    // Computed helper
    selectedElement: FunnelBlock | FunnelRow | FunnelColumn | FunnelSection | null;

    // View state
    viewDevice: 'desktop' | 'tablet' | 'mobile';
    isPreviewMode: boolean;
}

interface EditorActions {
    updateElement: (id: string, payload: any) => void;
    selectElement: (id: string | null, type?: 'section' | 'row' | 'column' | 'block') => void;
    setFunnel: (funnel: FunnelData) => void;
    setActivePageId: (id: string) => void;
    setViewDevice: (device: 'desktop' | 'tablet' | 'mobile') => void;
    setIsPreviewMode: (is: boolean) => void;
    saveFunnel: () => void;
    deleteElement: (id: string) => void;
}

interface EditorContextType {
    state: EditorState;
    actions: EditorActions;
}

const EditorContext = createContext<EditorContextType | undefined>(undefined);

// Helper function to find and update a node deep in the tree
const recursiveUpdate = (elements: any[], targetId: string, newProps: any): any[] => {
    return elements.map((node) => {
        // 1. Found the element? Update it.
        if (node.id === targetId) {
            // Apply updates
            // Handle style deep merge if needed, but usually payload is partial
            // The user snippet suggested:
            // if (payload.style) return { ...el, ...payload, style: { ...el.style, ...payload.style } };

            const updatedNode = { ...node, ...newProps };

            if (newProps.style && node.style) {
                updatedNode.style = { ...node.style, ...newProps.style };
            }
            if (newProps.content && node.content) {
                updatedNode.content = { ...node.content, ...newProps.content };
            }

            return updatedNode;
        }

        // 2. Has children? Dig deeper.
        const newNode = { ...node }; // Clone current node to ensure immutability
        let hasChanges = false;

        // Check Sections
        if (newNode.sections && newNode.sections.length > 0) {
            const updatedSections = recursiveUpdate(newNode.sections, targetId, newProps);
            if (updatedSections !== newNode.sections) {
                newNode.sections = updatedSections;
                hasChanges = true;
            }
        }

        // Check Rows
        if (newNode.rows && newNode.rows.length > 0) {
            const updatedRows = recursiveUpdate(newNode.rows, targetId, newProps);
            if (updatedRows !== newNode.rows) {
                newNode.rows = updatedRows;
                hasChanges = true;
            }
        }

        // Check Columns
        if (newNode.columns && newNode.columns.length > 0) {
            const updatedColumns = recursiveUpdate(newNode.columns, targetId, newProps);
            if (updatedColumns !== newNode.columns) {
                newNode.columns = updatedColumns;
                hasChanges = true;
            }
        }

        // Check Blocks (Legacy or Direct Children)
        if (newNode.blocks && newNode.blocks.length > 0) {
            const updatedBlocks = recursiveUpdate(newNode.blocks, targetId, newProps);
            if (updatedBlocks !== newNode.blocks) {
                newNode.blocks = updatedBlocks;
                hasChanges = true;
            }
        }

        // Check Nested Group (Special Block Type)
        if (newNode.type === 'nested_group' && newNode.rows && newNode.rows.length > 0) {
            const updatedNestedRows = recursiveUpdate(newNode.rows, targetId, newProps);
            if (updatedNestedRows !== newNode.rows) {
                newNode.rows = updatedNestedRows;
                hasChanges = true;
            }
        }

        // 3. Not the one? Return as is (or new node if children changed).
        // Since we map, we always return a node. 
        // Note: The original 'deepUpdate' was returning updated nodes correctly because map creates new array.
        // But explicitly tracking 'hasChanges' isn't strictly necessary with map unless we want referential equality optimization.
        // The user's code just returns recursiveUpdate result which is fine.

        return newNode;
    });
};


// Finder Recursive
const deleteRecursive = (items: any[], id: string): any[] => {
    return items.map(item => {
        const newItem = { ...item };

        if (newItem.blocks) newItem.blocks = deleteRecursive(newItem.blocks, id);
        if (newItem.columns) newItem.columns = deleteRecursive(newItem.columns, id);
        if (newItem.rows) newItem.rows = deleteRecursive(newItem.rows, id);

        if (newItem.type === 'nested_group' && newItem.rows) {
            newItem.rows = deleteRecursive(newItem.rows, id);
        }

        return newItem;
    }).filter(item => item.id !== id);
};

const findElementRecursive = (items: any[], id: string): any | null => {
    for (const item of items) {
        if (item.id === id) return item;

        let children: any[] = [];
        if (item.sections) children = item.sections;
        else if (item.rows) children = item.rows;
        else if (item.columns) children = item.columns;
        else if (item.blocks) children = item.blocks;
        else if (item.type === 'nested_group' && item.rows) children = item.rows;

        if (children.length > 0) {
            const found = findElementRecursive(children, id);
            if (found) return found;
        }
    }
    return null;
};


export const EditorProvider: React.FC<{
    children: React.ReactNode;
    initialFunnel: FunnelData | null;
    onSave?: (funnel: FunnelData) => void;
}> = ({ children, initialFunnel, onSave }) => {

    const [funnel, setFunnel] = useState<FunnelData | null>(initialFunnel);
    const [activePageId, setActivePageId] = useState<string>(initialFunnel?.pages?.[0]?.id || '');
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [selectedElementType, setSelectedElementType] = useState<'section' | 'row' | 'column' | 'block' | null>(null);

    // View State
    const [viewDevice, setViewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
    const [isPreviewMode, setIsPreviewMode] = useState(false);

    // Sync initialFunnel if it changes
    useEffect(() => {
        if (initialFunnel) {
            setFunnel(initialFunnel);
            if (!activePageId && initialFunnel.pages.length > 0) {
                setActivePageId(initialFunnel.pages[0].id);
            }
        }
    }, [initialFunnel]);


    // Actions
    const updateElement = useCallback((id: string, payload: any) => {
        console.log("Updating Element:", id, payload); // DEBUG LOG

        setFunnel((prev) => {
            if (!prev) return null;

            // Optimization: Only update current page content logic
            return {
                ...prev,
                pages: prev.pages.map((page) => {
                    if (page.id === activePageId || true) { // Active page logic but safer to check ID if we had headers outside pages
                        return {
                            ...page,
                            sections: recursiveUpdate(page.sections, id, payload)
                        };
                    }
                    return page;
                })
            };
        });
    }, [activePageId]);

    const selectElement = useCallback((id: string | null, type?: 'section' | 'row' | 'column' | 'block') => {
        setSelectedElementId(id);
        if (id && type) setSelectedElementType(type);
        else if (!id) setSelectedElementType(null);
    }, []);

    const saveFunnel = useCallback(() => {
        if (funnel && onSave) {
            onSave(funnel);
        }
    }, [funnel, onSave]);

    const deleteElement = useCallback((id: string) => {
        setFunnel((prev) => {
            if (!prev) return null;
            const updatedPages = prev.pages.map(p => {
                if (p.id === activePageId || true) {
                    return {
                        ...p,
                        sections: deleteRecursive(p.sections, id)
                    };
                }
                return p;
            });
            return { ...prev, pages: updatedPages };
        });
        setSelectedElementId(null);
    }, [activePageId]);


    // Derived State
    const activePage = useMemo(() => funnel?.pages.find(p => p.id === activePageId), [funnel, activePageId]);

    const selectedElement = useMemo(() => {
        if (!selectedElementId || !activePage) return null;
        return findElementRecursive(activePage.sections, selectedElementId);
    }, [selectedElementId, activePage]);


    const value = {
        state: {
            funnel,
            activePageId,
            selectedElementId,
            selectedElementType,
            selectedElement,
            viewDevice,
            isPreviewMode
        },
        actions: {
            updateElement,
            selectElement,
            setFunnel,
            setActivePageId,
            setViewDevice,
            setIsPreviewMode,
            saveFunnel,
            deleteElement
        }
    };

    return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
};

export const useEditor = () => {
    const context = useContext(EditorContext);
    if (!context) {
        throw new Error('useEditor must be used within an EditorProvider');
    }
    return context;
};
