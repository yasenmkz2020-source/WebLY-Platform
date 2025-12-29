import React from 'react';

export const ParagraphElement = ({ block }: any) => {
    const element = block;
    const styles = block.style || {};
    // 🟢 FIX: Handle String vs Object 
    const textContent = typeof element.content === 'string' ? element.content : element.content?.text || 'New Paragraph';

    return (
        <p className='w-full break-words'
            style={{
                fontSize: styles.fontSize || '16px',
                color: styles.color || '#475569',
                textAlign: styles.textAlign || 'left',
                fontWeight: styles.fontWeight || 'normal',
                lineHeight: styles.lineHeight || '1.5',
                fontStyle: styles.fontStyle || 'normal',
                textDecoration: styles.textDecoration || 'none',

                marginTop: styles.marginTop,
                marginBottom: styles.marginBottom,
                padding: styles.padding || '10px'
            }}
        >
            {textContent}
        </p>
    );
};
