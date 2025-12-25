import React from 'react';
import { FunnelBlock } from '../../types';
import { MousePointerClick } from 'lucide-react';

interface ButtonElementProps {
    block: FunnelBlock;
}

export const ButtonElement: React.FC<ButtonElementProps> = ({ block }) => {
    const { text, url, width, icon } = block.content;
    const style = block.style || {};
    const isFullWidth = width === '100%' || style.width === '100%';

    return (
        <div className={`flex ${style.align === 'left' ? 'justify-start' : style.align === 'right' ? 'justify-end' : 'justify-center'} w-full`}>
            <a
                href={url || '#'}
                onClick={(e) => e.preventDefault()} // Prevent navigation in editor
                className="flex items-center justify-center gap-2 transition-all hover:brightness-110 active:scale-95 cursor-pointer text-center"
                style={{
                    backgroundColor: style.backgroundColor || '#7c3aed',
                    color: style.color || '#ffffff',
                    padding: style.padding || '12px 24px',
                    borderRadius: style.borderRadius || '8px',
                    fontSize: style.fontSize || '16px',
                    fontWeight: style.fontWeight || 'bold',
                    width: isFullWidth ? '100%' : 'auto',
                    border: style.border || 'none',
                    boxShadow: style.shadow || 'none',
                    ...style
                }}
            >
                {icon && <span className="text-xl">{icon}</span>}
                <span>{text || 'Click Here'}</span>
            </a>
        </div>
    );
};
