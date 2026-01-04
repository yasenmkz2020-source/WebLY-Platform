import React from 'react';

export const HtmlElement = ({ block }: { block: any }) => {
    const { content, style } = block;
    return (
        <div
            className='min-h-[60px] bg-slate-50 border border-slate-200 p-2 text-xs font-mono overflow-hidden relative group w-full'
            style={style}
        >
            {content ? (
                <div dangerouslySetInnerHTML={{ __html: content }} />
            ) : (
                <div className='text-slate-400 text-center p-4 flex flex-col items-center justify-center h-full gap-2 select-none'>
                    <span className="text-xl font-bold">&lt;/&gt;</span>
                    <span>Raw HTML Block</span>
                </div>
            )}
        </div>
    );
};
