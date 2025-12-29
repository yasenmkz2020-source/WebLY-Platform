import React from 'react';
import { Music } from 'lucide-react';

export const AudioElement = ({ block, element, styles }: any) => {
    // Handle both 'block' (from BlockRenderer) and direct props
    const targetElement = block || element;
    const targetStyles = styles || targetElement?.style || {};

    // Support content={ src: '...' } or content='src'
    const audioSrc = targetElement?.content?.src || (typeof targetElement?.content === 'string' ? targetElement.content : null);

    return (
        <div style={targetStyles} className="w-full p-2">
            {audioSrc ? (
                <div className="w-full bg-white rounded-full shadow-sm border p-2">
                    <audio controls className="w-full focus:outline-none" src={audioSrc}>
                        Your browser does not support the audio element.
                    </audio>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-lg">
                    <Music size={32} className="text-slate-300 mb-2" />
                    <span className="text-sm font-bold text-slate-400">Audio Player</span>
                    <span className="text-xs text-slate-300">Click to configure audio source</span>
                </div>
            )}
        </div>
    );
};
