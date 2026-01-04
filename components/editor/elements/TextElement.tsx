import React from 'react';
import { FunnelBlock } from '../../types';

interface TextElementProps {
    block: FunnelBlock;
}

export const TextElement: React.FC<TextElementProps> = ({ block }) => {
    const styles = block.style || {};
    const content = (block.content as any) || {};

    const containerStyle = {
        ...styles,
        boxShadow: styles.boxShadow || 'none',
        borderRadius: styles.borderRadius || '0px',
        opacity: styles.opacity || 1,
        // Remove text specific styles from container if they should only apply to text node?
        // But usually inheriting is fine.
    };

    const textStyle = {
        color: styles.color,
        textAlign: styles.textAlign as any,
        fontSize: styles.fontSize,
        fontWeight: styles.fontWeight,
        fontFamily: styles.fontFamily
    };

    return (
        <div className="w-full relative" style={containerStyle}>
            {block.type === 'headline' && (
                <h1 className="text-4xl font-bold leading-tight" style={textStyle}>
                    {content.text || content.innerText || 'عنوان رئيسي'}
                </h1>
            )}

            {block.type === 'subheadline' && (
                <h2 className="text-2xl font-semibold leading-snug" style={textStyle}>
                    {content.text || content.innerText || 'عنوان فرعي'}
                </h2>
            )}

            {(block.type === 'paragraph' || block.type === 'text') && (
                <p className="text-base leading-relaxed whitespace-pre-wrap" style={textStyle}>
                    {content.text || content.innerText || 'أضف النص الخاص بك هنا. انقر للتحرير.'}
                </p>
            )}

            {block.type === 'list' && (
                <ul className="list-disc list-inside space-y-1" style={textStyle}>
                    <li>بند قائمة رقم 1</li>
                    <li>بند قائمة رقم 2</li>
                    <li>بند قائمة رقم 3</li>
                </ul>
            )}
        </div>
    );
};
