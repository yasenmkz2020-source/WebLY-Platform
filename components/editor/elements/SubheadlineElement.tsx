import React from 'react';

export const SubheadlineElement = ({ block }: any) => {
    const element = block;
    const styles = block.style || {};
    // 🟢 FIX: Check if content is a string or an object 
    const textContent = typeof element.content === 'string' ? element.content : element.content?.text || 'New Subheadline';

    return (
        <h3 className='w-full break-words' // break-words prevents layout breaking 
            style={{
                // Typography 
                fontSize: styles.fontSize || '24px',
                color: styles.color || '#334155',
                textAlign: styles.textAlign || 'center',
                fontWeight: styles.fontWeight || 'bold',
                lineHeight: styles.lineHeight || '1.3',
                fontStyle: styles.fontStyle || 'normal',
                textDecoration: styles.textDecoration || 'none',

                // Spacing
                marginTop: styles.marginTop,
                marginBottom: styles.marginBottom,
                padding: styles.padding || '10px'
            }}
        >
            {textContent}
        </h3>
    );
};
