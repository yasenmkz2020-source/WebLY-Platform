import { useState, useCallback } from 'react';

export function useHistory<T>(initialState: T) {
    const [index, setIndex] = useState(0);
    const [history, setHistory] = useState<T[]>([initialState]);

    // Robust state retrieval: protect against index out of bounds
    const state = history[index] !== undefined ? history[index] : history[history.length - 1];

    const setState = useCallback((newState: T | ((prev: T) => T)) => {
        // We use the current state from closure, which is fresh due to [history, index] dep
        const current = history[index];
        const resolvedState = typeof newState === 'function' ? (newState as (prev: T) => T)(current) : newState;

        // If no change, do nothing (and DO NOT increment index)
        if (JSON.stringify(current) === JSON.stringify(resolvedState)) {
            return;
        }

        setHistory((prev) => {
            const newHistory = prev.slice(0, index + 1);
            newHistory.push(resolvedState);
            return newHistory;
        });

        setIndex((prev) => prev + 1);
    }, [history, index]);

    const undo = useCallback(() => {
        setIndex((prev) => (prev > 0 ? prev - 1 : prev));
    }, []);

    const redo = useCallback(() => {
        setIndex((prev) => (prev < history.length - 1 ? prev + 1 : prev));
    }, [history.length]);

    return {
        state,
        set: setState,
        undo,
        redo,
        canUndo: index > 0,
        canRedo: index < history.length - 1,
        history
    };
}
