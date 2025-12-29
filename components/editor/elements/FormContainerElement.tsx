import React from 'react';

// This acts just like a Column/Row but is pre-styled for forms 
export const FormContainerElement = ({ block, children }: any) => {
    const element = block;
    const styles = block.style || {};

    return (
        <div className="relative group w-full" style={{
            // Default Form Styles 
            backgroundColor: styles.backgroundColor || '#ffffff',
            padding: styles.padding || '20px',
            borderRadius: styles.borderRadius || '8px',
            borderWidth: styles.borderWidth || '1px',
            borderStyle: styles.borderStyle || 'solid',
            borderColor: styles.borderColor || '#e2e8f0',
            boxShadow: styles.boxShadow || '0 4px 6px -1px rgba(0, 0, 0, 0.1)',

            // Spacing
            marginTop: styles.marginTop,
            marginBottom: styles.marginBottom,
        }}>
            {/* This is where the Inputs and Buttons will land */}
            <div className="flex flex-col gap-4 min-h-[50px]">
                {children}
            </div>

            {/* Helper text if empty */}
            {(!children || React.Children.count(children) === 0) && (
                <div className="text-center text-xs text-slate-300 py-4 border-2 border-dashed border-slate-100 rounded">
                    Drag Inputs & Buttons here
                </div>
            )}
        </div>
    );
};
