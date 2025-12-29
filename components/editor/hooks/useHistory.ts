import { useState, useCallback } from 'react';

export function useHistory<T>(initialState: T) {
    const [index, setIndex] = useState(0);
    const [history, setHistory] = useState<T[]>([initialState]);

    const state = history[index];

    // Update function (replaces setElements)
    const setState = useCallback((newState: T | ((prev: T) => T)) => {
        setHistory((prev) => {
            const current = prev[index];
            const resolvedState = typeof newState === 'function' ? (newState as (prev: T) => T)(current) : newState;

            // If no change, do nothing
            if (JSON.stringify(current) === JSON.stringify(resolvedState)) return prev;

            // Slice history if we are in the middle of undo stack
            const newHistory = prev.slice(0, index + 1);
            newHistory.push(resolvedState);

            return newHistory;
        });

        // We set index inside setHistory callback? No, setState logic ensures new history is pushed.
        // But we MUST update index AFTER history update.
        // Wait, React state updates are batched. 
        // If I call setHistory, 'prev' is the old history. The calculation `index + 1` relies on current index.
        // The implementation provided in the prompt logic `setIndex((prev) => prev + 1);` runs alongside.
        // However, if I slice locally in setHistory, the new length is `index + 2`.
        // So new index should be `index + 1`. This is correct.

        setIndex((prevIndex) => prevIndex + 1);
    }, [index]);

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
