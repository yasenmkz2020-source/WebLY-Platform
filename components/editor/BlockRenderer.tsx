import React from 'react';
import { VideoElement } from './elements/VideoElement';
import { ImageElement } from './elements/ImageElement';
import { TextElement } from './elements/TextElement';
import { ButtonElement } from './elements/ButtonElement';
import { FormContainer } from './elements/FormContainer';
import { SectionElement } from './elements/SectionElement';
import { RowElement } from './elements/RowElement';
import { FunnelBlock } from '../../types';
import { FloatingToolbar } from './FloatingToolbar'; // New Import

interface BlockRendererProps {
    block: FunnelBlock;
    isSelected?: boolean;
    selectedId?: string | null;
    readOnly?: boolean;
    onSelectElement?: (id: string) => void;
    onUpdateElement?: (id: string, updates: Partial<FunnelBlock>) => void;
    onDeleteElement?: (id: string) => void;
    onDuplicateElement?: (id: string) => void;
}

export const BlockRenderer = ({
    block,
    isSelected: legacyIsSelected,
    selectedId,
    readOnly,
    onSelectElement,
    onUpdateElement,
    onDeleteElement,
    onDuplicateElement
}: BlockRendererProps) => {
    const isPreviewMode = !!readOnly;

    const isSelected = selectedId ? block.id === selectedId : !!legacyIsSelected;
    const isLayoutBlock = block.type === 'section' || block.type === 'container' || block.type.startsWith('row');

    const renderContent = () => {
        const commonProps = {
            block,
            selectedId,
            readOnly,
            onSelectElement,
            onUpdateElement,
            onDeleteElement,
            onDuplicateElement
        };

        switch (block.type) {
            case 'headline':
            case 'subheadline':
            case 'paragraph':
            case 'text':
            case 'list':
                return <TextElement block={block} />;

            case 'image':
                return <ImageElement block={block} />;

            case 'video':
                return <VideoElement block={block} isPreviewMode={isPreviewMode} />;

            case 'button':
                return <ButtonElement block={block} />;

            case 'form':
            case 'input':
            case 'form-container':
                return <FormContainer block={block} isPreviewMode={isPreviewMode} />;

            case 'section':
            case 'container':
                return <SectionElement {...commonProps} />;

            case 'row':
            case 'row-1':
            case 'row-2':
            case 'row-3':
                return <RowElement {...commonProps} />;

            default:
                if (readOnly) return null;
                return (
                    <div className='p-4 border-2 border-red-200 bg-red-50 text-red-500 rounded text-center text-xs'>
                        Unknown: {block.type}
                    </div>
                );
        }
    };

    if (readOnly) {
        return renderContent();
    }

    // Wrapper for Editor Mode
    return (
        <div
            onClick={(e) => {
                e.stopPropagation();
                onSelectElement && onSelectElement(block.id);
            }}
            className={`relative transition-all duration-200 cursor-pointer
            ${!isLayoutBlock && isSelected ? 'ring-2 ring-purple-500 ring-offset-2 z-20 rounded-sm' : ''}
            ${!isLayoutBlock && !isSelected ? 'hover:ring-1 hover:ring-purple-300 rounded-sm' : ''}
         `}
            data-block-id={block.id}
        >
            {isSelected && !readOnly && (
                <React.Fragment>
                    {/* Top Label */}
                    {!isLayoutBlock && (
                        <div className="absolute -top-5 right-0 bg-purple-500 text-white text-[9px] px-1.5 py-0.5 rounded-t font-bold shadow-sm z-50 pointer-events-none">
                            {block.type.toUpperCase()}
                        </div>
                    )}

                    {/* Floating Toolbar */}
                    <div className="absolute -top-12 left-0 z-50">
                        <FloatingToolbar
                            element={block}
                            onUpdate={(updates) => onUpdateElement && onUpdateElement(block.id, updates)}
                            onDelete={() => onDeleteElement && onDeleteElement(block.id)}
                            onDuplicate={() => onDuplicateElement && onDuplicateElement(block.id)}
                        />
                    </div>
                </React.Fragment>
            )}

            {renderContent()}
        </div>
    );
};
