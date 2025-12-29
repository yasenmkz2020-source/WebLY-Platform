import React from 'react';

export const FormInputElement = ({ block }: any) => {
    const element = block;
    const styles = element?.style || {};
    const { type = 'text', placeholder = 'Enter text...', required = false } = element?.content || {};

    return (
        <div className='w-full' style={{
            paddingTop: styles.marginTop,
            paddingBottom: styles.marginBottom,
            paddingLeft: styles.marginLeft,
            paddingRight: styles.marginRight
        }}>
            <input
                type={type === 'phone' ? 'tel' : type}
                placeholder={placeholder + (required ? '*' : '')}
                readOnly // Read-only in editor 
                className='w-full outline-none transition-all pointer-events-none'
                style={{
                    padding: '12px 16px',
                    fontSize: styles.fontSize || '16px',
                    color: styles.color || '#333',
                    backgroundColor: styles.backgroundColor || '#ffffff',
                    borderStyle: styles.borderStyle || 'solid',
                    borderWidth: styles.borderWidth || '1px',
                    borderColor: styles.borderColor || '#cbd5e1',
                    borderRadius: styles.borderRadius || '4px',
                    boxShadow: styles.boxShadow || 'none',
                    height: styles.height || 'auto',
                    textAlign: styles.textAlign || 'left',
                    fontWeight: styles.fontWeight || 'normal',
                }}
            />
        </div>
    );
};
