import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Settings, Copy, Save, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FloatingToolbarProps {
    elementId: string;
    elementType: 'section' | 'row' | 'column' | 'block';
    onSettings: () => void;
    onDuplicate: () => void;
    onSaveToLibrary: () => void;
    onDelete: () => void;
    onMoveUp?: () => void;
    onMoveDown?: () => void;
    canMoveUp?: boolean;
    canMoveDown?: boolean;
    anchorElement: HTMLElement | null;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
}

export const FloatingElementToolbar: React.FC<FloatingToolbarProps> = ({
    elementId,
    elementType,
    onSettings,
    onDuplicate,
    onSaveToLibrary,
    onDelete,
    onMoveUp,
    onMoveDown,
    canMoveUp = false,
    canMoveDown = false,
    anchorElement,
    onMouseEnter,
    onMouseLeave
}) => {
    const [leftPos, setLeftPos] = useState({ top: 0, left: 0 });
    const [mainPos, setMainPos] = useState({ top: 0, left: 0 });

    useEffect(() => {
        if (!anchorElement) return;

        const updatePosition = () => {
            const rect = anchorElement.getBoundingClientRect();
            const scrollX = window.scrollX;
            const scrollY = window.scrollY;

            // 1. Left Arrows Handle (Vertical, left side)
            // Height approx: 14*2 + 8(padding) + 2(gap) + border ~ 40px
            const arrowToolbarHeight = 42;
            setLeftPos({
                top: rect.top + scrollY + (rect.height / 2) - (arrowToolbarHeight / 2),
                left: rect.left + scrollX - 30 // Stick to left border
            });

            // 2. Main Action Toolbar (Top-Right, Horizontal)
            // Height approx: 16 + 10(padding) ~ 28px
            const toolbarHeight = 34;
            const toolbarWidth = 130; // Approx max width
            let top = rect.top + scrollY - toolbarHeight - 2; // Just above border
            const left = rect.right + scrollX - toolbarWidth; // Align right edge

            // Flip if too close to top
            if (rect.top < 40) {
                top = rect.bottom + scrollY + 2;
            }

            setMainPos({ top, left });
        };

        updatePosition();
        window.addEventListener('scroll', updatePosition);
        window.addEventListener('resize', updatePosition);

        return () => {
            window.removeEventListener('scroll', updatePosition);
            window.removeEventListener('resize', updatePosition);
        };
    }, [anchorElement]);

    if (!anchorElement) return null;

    const getStyles = () => {
        const map: Record<string, string> = {
            'section': '#8b5cf6', // Purple
            'row': '#10b981',     // Green
            'column': '#f59e0b',  // Orange
            'block': '#f59e0b',   // Orange
            'default': '#f59e0b'
        };
        const color = map[elementType] || map.default;
        return { backgroundColor: color };
    };

    const style = getStyles();

    return createPortal(
        <>
            <AnimatePresence>
                {/* 1. COMPACT LEFT SIDE ARROWS (Vertical) */}
                {(onMoveUp || onMoveDown) && (
                    <motion.div
                        key={`left-arrows-${elementId}`}
                        initial={{ opacity: 0, x: 10, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 5, scale: 0.9 }}
                        transition={{ duration: 0.15 }}
                        className="fixed z-[1000] flex flex-col items-center text-white rounded shadow-md overflow-hidden border border-white/10"
                        style={{
                            top: leftPos.top,
                            left: leftPos.left,
                            backgroundColor: style.backgroundColor,
                            padding: '4px 2px',
                            gap: '2px',
                            pointerEvents: 'auto'
                        }}
                        onMouseEnter={(e) => { e.stopPropagation(); }}
                        onMouseLeave={(e) => { e.stopPropagation(); }}
                    >
                        {onMoveUp && (
                            <button
                                onClick={(e) => { e.stopPropagation(); if (canMoveUp) onMoveUp(); }}
                                disabled={!canMoveUp}
                                className={`flex items-center justify-center p-0.5 rounded transition-colors ${canMoveUp ? 'hover:bg-black/20' : 'opacity-40 cursor-not-allowed'}`}
                                title="نقل للأعلى"
                                style={{ width: 20, height: 20 }}
                            >
                                <ArrowUp size={14} />
                            </button>
                        )}
                        {onMoveDown && (
                            <button
                                onClick={(e) => { e.stopPropagation(); if (canMoveDown) onMoveDown(); }}
                                disabled={!canMoveDown}
                                className={`flex items-center justify-center p-0.5 rounded transition-colors ${canMoveDown ? 'hover:bg-black/20' : 'opacity-40 cursor-not-allowed'}`}
                                title="نقل للأسفل"
                                style={{ width: 20, height: 20 }}
                            >
                                <ArrowDown size={14} />
                            </button>
                        )}
                    </motion.div>
                )}

                {/* 2. COMPACT MAIN TOOLBAR (Top-Right, Horizontal) */}
                <motion.div
                    key={`main-toolbar-${elementId}`}
                    initial={{ opacity: 0, y: 5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="fixed z-[1000] flex items-center text-white rounded-md shadow-lg overflow-hidden border border-white/10"
                    style={{
                        top: mainPos.top,
                        left: mainPos.left,
                        backgroundColor: style.backgroundColor,
                        padding: '4px 6px',
                        gap: '4px',
                        pointerEvents: 'auto'
                    }}
                    onMouseEnter={(e) => { e.stopPropagation(); }}
                    onMouseLeave={(e) => { e.stopPropagation(); }}
                >
                    <button onClick={(e) => { e.stopPropagation(); onSettings(); }} className="p-1 hover:bg-black/20 rounded transition-colors" title="الإعدادات">
                        <Settings size={16} />
                    </button>

                    <button onClick={(e) => { e.stopPropagation(); onDuplicate(); }} className="p-1 hover:bg-black/20 rounded transition-colors" title="تكرار">
                        <Copy size={16} />
                    </button>

                    <button onClick={(e) => { e.stopPropagation(); onSaveToLibrary(); }} className="p-1 hover:bg-black/20 rounded transition-colors" title="حفظ">
                        <Save size={16} />
                    </button>

                    <div className="w-[1px] h-3 bg-white/30 mx-0.5"></div>

                    <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1 hover:bg-red-500 rounded transition-colors" title="حذف">
                        <Trash2 size={16} />
                    </button>
                </motion.div>
            </AnimatePresence>
        </>,
        document.body
    );
};
