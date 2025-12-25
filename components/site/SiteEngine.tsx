
'use client';

import React from 'react';
import { FunnelSection } from '../types';
import { RowRenderer } from '../RowRenderer';

interface SiteEngineProps {
    sections: FunnelSection[];
    isPreview?: boolean;
}

export const SiteEngine: React.FC<SiteEngineProps> = ({ sections, isPreview = true }) => {
    if (!sections || sections.length === 0) return null;

    // Dummy handlers for Pure Mode
    const noOp = () => { };

    return (
        <div className="w-full flex flex-col">
            {sections.map((section) => (
                <section
                    key={section.id}
                    id={section.id}
                    className="relative w-full"
                    style={{
                        backgroundColor: section.style?.backgroundColor,
                        backgroundImage: section.style?.backgroundImage ? `url(${section.style.backgroundImage})` : undefined,
                        paddingTop: section.style?.paddingY || '40px', // Use default if missing
                        paddingBottom: section.style?.paddingY || '40px',
                        ...section.style
                    }}
                >
                    {/* Render Content Rows */}
                    {section.rows && section.rows.length > 0 && (
                        <div className={`w-full mx-auto ${section.id === 'header' || section.id === 'footer' ? '' : 'container'}`}>
                            <RowRenderer
                                rows={section.rows}
                                sectionId={section.id}
                                selectedRowId={null}
                                selectedColumnId={null}
                                selectedBlockId={null}
                                isPreviewMode={true} // Force Preview Mode
                                now={Date.now()}
                                // Pass No-Ops
                                onSelectRow={noOp}
                                onSelectColumn={noOp}
                                onSelectBlock={noOp}
                                onDeleteBlock={noOp}
                                onDrop={noOp}
                            />
                        </div>
                    )}
                </section>
            ))}
        </div>
    );
};
