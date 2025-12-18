import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, BarChart3, HelpCircle, User, Moon, Sun, ArrowRight, Command } from 'lucide-react';

export type CommandAction = 'NEW_FUNNEL' | 'GOTO_ANALYTICS' | 'OPEN_HELP' | 'UPDATE_PROFILE' | 'TOGGLE_THEME';

interface CommandPaletteProps {
    isOpen?: boolean; // Can be controlled
    onClose?: () => void;
    onAction?: (action: CommandAction) => void;
}

const COMMANDS = [
    { id: 'NEW_FUNNEL', label: 'إنشاء قمع مبيعات جديد', icon: <Plus size={18} />, shortcut: 'N' },
    { id: 'GOTO_ANALYTICS', label: 'الذهاب إلى لوحة التحليلات', icon: <BarChart3 size={18} />, shortcut: 'A' },
    { id: 'OPEN_HELP', label: 'فتح مركز المساعدة', icon: <HelpCircle size={18} />, shortcut: 'H' },
    { id: 'UPDATE_PROFILE', label: 'تحديث صورة الملف الشخصي', icon: <User size={18} />, shortcut: 'P' },
    { id: 'TOGGLE_THEME', label: 'التبديل بين المظهر الفاتح والداكن', icon: <Moon size={18} />, shortcut: 'T' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ onAction }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    // Toggle with Cmd+K / Ctrl+K
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(prev => !prev);
                setQuery('');
                setSelectedIndex(0);
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Filter commands
    const filteredCommands = COMMANDS.filter(cmd =>
        cmd.label.toLowerCase().includes(query.toLowerCase())
    );

    // Navigation
    useEffect(() => {
        const handleNavigation = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredCommands[selectedIndex]) {
                    handleSelect(filteredCommands[selectedIndex].id as CommandAction);
                }
            }
        };

        window.addEventListener('keydown', handleNavigation);
        return () => window.removeEventListener('keydown', handleNavigation);
    }, [isOpen, filteredCommands, selectedIndex]);

    const handleSelect = (actionId: CommandAction) => {
        setIsOpen(false);
        if (onAction) onAction(actionId);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[9999]"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-[10000] overflow-hidden flex flex-col font-[Cairo]"
                        dir="rtl"
                    >
                        {/* Search Input */}
                        <div className="flex items-center px-4 py-4 border-b border-gray-100 dark:border-gray-700">
                            <Search className="text-gray-400" size={20} />
                            <input
                                autoFocus
                                type="text"
                                placeholder="ابحث عن أمر..."
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setSelectedIndex(0);
                                }}
                                className="flex-1 bg-transparent border-none outline-none px-4 text-lg text-gray-900 dark:text-white placeholder-gray-400"
                            />
                            <div className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md text-xs text-gray-400 font-mono">ESC</div>
                        </div>

                        {/* List */}
                        <div className="max-h-[300px] overflow-y-auto p-2">
                            {filteredCommands.length > 0 ? (
                                filteredCommands.map((cmd, idx) => (
                                    <button
                                        key={cmd.id}
                                        onClick={() => handleSelect(cmd.id as CommandAction)}
                                        onMouseEnter={() => setSelectedIndex(idx)}
                                        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-right transition-colors ${idx === selectedIndex
                                                ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300'
                                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            {cmd.icon}
                                            <span className="font-medium">{cmd.label}</span>
                                        </div>
                                        {idx === selectedIndex && (
                                            <ArrowRight size={16} className="opacity-50" />
                                        )}
                                    </button>
                                ))
                            ) : (
                                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                                    لا توجد نتائج لـ "{query}"
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Command size={12} />
                                <span>للتحرك</span>
                                <span className="font-mono bg-white dark:bg-gray-700 px-1 rounded">↑↓</span>

                                <span>للاختيار</span>
                                <span className="font-mono bg-white dark:bg-gray-700 px-1 rounded">Enter</span>
                            </div>
                            <div>WebLY Commands</div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
