import React from 'react';
import { FunnelBlock } from '../../types';

interface TextElementProps {
    block: FunnelBlock;
}

export const TextElement: React.FC<TextElementProps> = ({ block }) => {
    const Tag = block.type === 'headline' ? 'h2' : block.type === 'paragraph' ? 'p' : 'div';

    // Default styles
    const defaultStyles: React.CSSProperties = {
        textAlign: block.content.align || 'center',
        whiteSpace: 'pre-wrap',
        fontSize: block.type === 'headline' ? '2rem' : '1rem',
        fontWeight: block.type === 'headline' ? 'bold' : 'normal',
        color: 'inherit',
        ...block.style
    };

    return (
        <Tag className="w-full wrap-break-word" style={defaultStyles}>
            {block.content.text || 'نص افتراضي'}
        </Tag>
    );
};
