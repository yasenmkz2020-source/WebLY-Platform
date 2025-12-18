import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Lightbulb, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- CONTEXT ---
interface HintContextType {
    showHints: boolean;
    toggleHints: () => void;
}

const HintContext = createContext<HintContextType>({
    showHints: true,
    toggleHints: () => { },
});

export const useHints = () => useContext(HintContext);

export const HintProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [showHints, setShowHints] = useState(true);
    const toggleHints = () => setShowHints(prev => !prev);

    return (
        <HintContext.Provider value={{ showHints, toggleHints }}>
            {children}
        </HintContext.Provider>
    );
};

// --- COMPONENT ---
interface SmartHintProps {
    tip: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
    icon?: 'bulb' | 'sparkle';
}

export const SmartHint: React.FC<SmartHintProps> = ({
    tip,
    position = 'top',
    icon = 'sparkle'
}) => {
    const { showHints } = useHints();
    const [isHovered, setIsHovered] = useState(false);

    if (!showHints) return null;

    return (
        <div
            className="absolute -top-2 -right-2 z-30 inline-flex"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.1 }}
                className="w-5 h-5 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white shadow-md cursor-help z-30"
            >
                {icon === 'bulb' ? <Lightbulb size={10} fill="currentColor" /> : <Sparkles size={10} fill="currentColor" />}
            </motion.div>

            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 5 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                        className={`absolute z-40 w-48 p-3 bg-gray-900 text-white text-xs rounded-xl shadow-xl border border-gray-700 pointer-events-none
                            ${position === 'top' ? 'bottom-full mb-2' : ''}
                            ${position === 'bottom' ? 'top-full mt-2' : ''}
                            ${position === 'left' ? 'right-full mr-2' : ''}
                            ${position === 'right' ? 'left-full ml-2' : ''}
                            right-0
                        `}
                    >
                        <div className="font-bold mb-1 flex items-center gap-1 text-yellow-400">
                            <Lightbulb size={12} /> تلميح ذكي
                        </div>
                        <p className="leading-relaxed opacity-90">{tip}</p>

                        {/* Little Arrow */}
                        <div className={`absolute w-2 h-2 bg-gray-900 rotate-45 border-r border-b border-gray-700
                             ${position === 'top' ? '-bottom-1 right-2 border-l-0 border-t-0' : ''}
                             ${position === 'bottom' ? '-top-1 right-2 border-r-0 border-b-0 border-l border-t' : ''} 
                        `}></div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
