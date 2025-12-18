import React from 'react';

interface HtmlEmbedBlockProps {
    code: string;
    style?: any;
    className?: string;
}

export const HtmlEmbedBlock: React.FC<HtmlEmbedBlockProps> = ({ code, style, className }) => {
    // Fallback if no code
    if (!code) {
        return (
            <div className="p-4 bg-gray-100 text-gray-400 text-center border-2 border-dashed border-gray-300 rounded-lg">
                Empty HTML Block
            </div>
        );
    }

    return (
        <div className={`w-full overflow-hidden ${className}`} style={style}>
            {/* Overlay to intercept clicks in editor so user can select the block without interacting with iframe contents immediately */}
            <div className="absolute inset-0 z-10 bg-transparent" />

            <iframe
                srcDoc={`
                    <!DOCTYPE html>
                    <html>
                        <head>
                            <base target="_parent">
                            <style>
                                body { margin: 0; padding: 0; font-family: sans-serif; overflow: hidden; }
                                * { box-sizing: border-box; }
                            </style>
                        </head>
                        <body>
                            ${code}
                        </body>
                    </html>
                `}
                className="w-full border-0 min-h-[50px]"
                style={{ height: '100%', minHeight: '100px' }}
                sandbox="allow-scripts allow-popups allow-forms allow-same-origin"
                title="HTML Embed"
            />
        </div>
    );
};
