import React from 'react';
import { FunnelBlock } from '../../types';

export const ButtonElement = ({ block }: { block: FunnelBlock }) => {
    const styles = block.style || {};
    const content = block.content || {};

    return (
        <div className="w-full relative" style={{ textAlign: styles.textAlign as any || 'center', padding: styles.margin || '0' }}>
            <button
                className="px-8 py-3 transition-all transform active:scale-95 inline-flex items-center justify-center"
                style={{
                    backgroundColor: styles.backgroundColor || '#7c3aed',
                    color: styles.color || '#ffffff',
                    border: styles.border || 'none',
                    borderRadius: styles.borderRadius || '4px',
                    fontSize: styles.fontSize || '1rem',
                    fontWeight: styles.fontWeight || 'bold',
                    boxShadow: styles.boxShadow || '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    opacity: styles.opacity || 1,
                    width: styles.width === '100%' ? '100%' : 'auto',
                    // Apply any other styles spread
                    ...styles,
                    // Ensure textAlign doesn't override flex centering of button text unless intended
                    textAlign: 'center'
                }}
            >
                {content.buttonText || content.text || 'Call to Action'}
            </button>
        </div>
    );
};
