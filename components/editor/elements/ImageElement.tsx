import React from 'react';
import { FunnelBlock } from '../../types';
import { Image as ImageIcon } from 'lucide-react';

export const ImageElement = ({ block }: { block: FunnelBlock }) => {
    const styles = block.style || {};
    const content = block.content || {};

    return (
        <div className="w-full relative group" style={{ textAlign: styles.textAlign as any || 'center' }}>
            {content.src ? (
                <img
                    src={content.src}
                    alt={content.alt || 'Image'}
                    className="max-w-full inline-block object-cover transition-all"
                    style={{
                        ...styles,
                        width: styles.width || '100%',
                        height: styles.height || 'auto',
                        boxShadow: styles.boxShadow || 'none',
                        borderRadius: styles.borderRadius || '0px',
                        opacity: styles.opacity || 1,
                    }}
                />
            ) : (
                <div
                    className="w-full h-64 bg-slate-100 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded text-slate-400"
                    style={{
                        ...styles,
                        borderRadius: styles.borderRadius || styles.borderRadius || '8px',
                        opacity: styles.opacity || 1
                    }}
                >
                    <ImageIcon size={48} className="mb-2 opacity-50" />
                    <span className="text-sm font-medium">No Image Selected</span>
                </div>
            )}
        </div>
    );
};
