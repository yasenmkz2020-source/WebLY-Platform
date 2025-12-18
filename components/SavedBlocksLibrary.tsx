import React, { useState, useEffect } from 'react';
import { Box, LayoutGrid, Trash2, Plus, GripVertical } from 'lucide-react';
import { SavedBlock, FunnelBlock, FunnelSection } from '../types';

interface SavedBlocksLibraryProps {
    onDragStart: (e: React.DragEvent, item: SavedBlock) => void;
}

export const SavedBlocksLibrary: React.FC<SavedBlocksLibraryProps> = ({ onDragStart }) => {
    const [savedItems, setSavedItems] = useState<SavedBlock[]>([]);

    useEffect(() => {
        loadLibrary();

        // Listen for library updates (custom event for simplicity across components)
        const handleUpdate = () => loadLibrary();
        window.addEventListener('webly:library-updated', handleUpdate);
        return () => window.removeEventListener('webly:library-updated', handleUpdate);
    }, []);

    const loadLibrary = () => {
        const stored = localStorage.getItem('webly_library');
        if (stored) {
            try {
                setSavedItems(JSON.parse(stored));
            } catch (e) {
                console.error("Failed to load library", e);
            }
        }
    };

    const deleteItem = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (window.confirm('هل أنت متأكد من حذف هذا العنصر من المكتبة؟')) {
            const updated = savedItems.filter(item => item.id !== id);
            localStorage.setItem('webly_library', JSON.stringify(updated));
            setSavedItems(updated);
        }
    };

    if (savedItems.length === 0) {
        return (
            <div className="p-6 text-center text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 m-4">
                <Box size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-xs">المكتبة فارغة.</p>
                <p className="text-[10px] mt-1 text-gray-500">
                    احفظ العناصر التي تكرر استخدامها هنا. انقر على أي عنصر في لوحة التصميم واختر "حفظ في المكتبة".
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3 p-4">
            {savedItems.map(item => (
                <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => onDragStart(e, item)}
                    className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 cursor-grab hover:border-violet-500 hover:shadow-md transition-all"
                >
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-md ${item.type === 'section' ? 'bg-violet-50 text-violet-600' : 'bg-gray-100 text-gray-500'}`}>
                            {item.type === 'section' ? <LayoutGrid size={16} /> : <Box size={16} />}
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate max-w-[120px]">{item.name}</h4>
                            <span className="text-[10px] text-gray-400 block">{item.type === 'section' ? 'قسم كامل' : 'عنصر'}</span>
                        </div>
                    </div>

                    {/* Delete Button */}
                    <button
                        onClick={(e) => deleteItem(item.id, e)}
                        className="absolute top-2 left-2 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                    >
                        <Trash2 size={14} />
                    </button>

                    {/* Drag Handle Mockup */}
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-300 opacity-0 group-hover:opacity-50">
                        <GripVertical size={14} />
                    </div>
                </div>
            ))}
        </div>
    );
};

// Static Helper to Save Item
export const saveToLibrary = (item: SavedBlock) => {
    const stored = localStorage.getItem('webly_library');
    const items: SavedBlock[] = stored ? JSON.parse(stored) : [];
    items.unshift(item); // Add to top
    localStorage.setItem('webly_library', JSON.stringify(items));
    // Dispatch event to update UI
    window.dispatchEvent(new Event('webly:library-updated'));
};
