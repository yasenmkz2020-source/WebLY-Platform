import React from 'react';
import { FunnelBlock } from '../../types';
import { Image as ImageIcon } from 'lucide-react';

interface ImageElementProps {
    block: FunnelBlock;
}

export const ImageElement: React.FC<ImageElementProps> = ({ block }) => {
    const { url, alt } = block.content;
    const style = block.style || {};

    if (!url) {
        return (
            <div className="w-full aspect-video bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400">
                <ImageIcon size={48} className="mb-2 opacity-50" />
                <span className="text-sm font-medium">اختر صورة</span>
            </div>
        );
    }

    return (
        <div className={`text-${block.content.align || 'center'} w-full`}>
            <img
                src={url}
                alt={alt || 'Image'}
                className="max-w-full h-auto inline-block transition-all"
                style={{
                    borderRadius: style.borderRadius,
                    border: style.border,
                    boxShadow: style.shadow,
                    width: style.width,
                    opacity: style.opacity,
                    ...style
                }}
            />
        </div>
    );
};
