import React from 'react';

export const HeadlineElement = ({ block }: any) => {
    const element = block;
    const styles = block.style || {};
    // 🟢 FIX: Check if content is a string or an object 
    const textContent = typeof element.content === 'string' ? element.content : element.content?.text || 'New Headline';

    return (
        <h2 className='w-full break-words' // break-words prevents layout breaking 
            style={{
                // Typography 
                fontSize: styles.fontSize || '32px',
                color: styles.color || '#1e293b',
                textAlign: styles.textAlign || 'center',
                fontWeight: styles.fontWeight || 'bold',
                lineHeight: styles.lineHeight || '1.2',
                fontStyle: styles.fontStyle || 'normal',
                textDecoration: styles.textDecoration || 'none',

                // Spacing
                marginTop: styles.marginTop,
                marginBottom: styles.marginBottom,
                padding: styles.padding || '10px'
            }}
        >
            {textContent}
        </h2>
    );
};
