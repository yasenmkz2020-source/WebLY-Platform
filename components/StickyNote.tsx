import React, { useState } from 'react';

export const StickyNote: React.FC<{ initialText?: string, onSave?: (text: string) => void }> = ({ initialText = '', onSave }) => {
    const [text, setText] = useState(initialText);

    return (
        <div className="h-full bg-yellow-100 dark:bg-yellow-900/20 p-4 rounded-xl shadow-sm border border-yellow-200 dark:border-yellow-700/50 flex flex-col min-h-[200px]">
            <h4 className="text-yellow-800 dark:text-yellow-200 font-bold mb-2 text-sm flex items-center gap-2">
                📝 ملاحظات سريعة
            </h4>
            <textarea
                className="flex-1 bg-transparent border-none resize-none focus:ring-0 text-gray-800 dark:text-gray-100 text-sm leading-relaxed outline-none"
                placeholder="اكتب ملاحظاتك هنا..."
                value={text}
                onChange={(e) => {
                    setText(e.target.value);
                    if (onSave) onSave(e.target.value);
                }}
            />
        </div>
    );
};
