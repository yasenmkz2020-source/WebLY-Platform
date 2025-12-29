import React from 'react';

export const DividerElement = ({ block, style, styles }: any) => {
    const finalStyle = styles || style || block?.style || {};
    return (
        <div className='w-full flex justify-center py-2' style={{
            paddingTop: finalStyle.marginTop,
            paddingBottom: finalStyle.marginBottom,
        }}>
            <hr style={{
                width: finalStyle.width || '100%',
                height: finalStyle.thickness || '2px',
                backgroundColor: finalStyle.color || '#e2e8f0',
                border: 'none',
                borderRadius: '99px'
            }} />
        </div>
    );
};
