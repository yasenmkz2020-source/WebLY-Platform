import React from 'react';
import { VideoElement } from './elements/VideoElement';
import { ImageElement } from './elements/ImageElement';
import { TextElement } from './elements/TextElement';
import { ButtonElement } from './elements/ButtonElement';
import { FormContainer } from './elements/FormContainer';
import { SectionElement } from './elements/SectionElement';
import { RowElement } from './elements/RowElement';
import { FunnelBlock } from '../../types';
import { FloatingToolbar } from './FloatingToolbar';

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

    // New Color Logic
    const typeLower = block.type.toLowerCase();
    let ringColor = 'ring-orange-500';
    if (typeLower === 'section') ringColor = 'ring-green-500';
    else if (typeLower.includes('row')) ringColor = 'ring-blue-500';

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

        switch (typeLower) {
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
                // Note: SectionElement might need update to remove its own ring if redundant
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

    return (
        <div
            onClick={(e) => {
                e.stopPropagation();
                onSelectElement && onSelectElement(block.id);
            }}
            className={`relative transition-all duration-200 cursor-pointer group/block
            ${/* Apply Ring to ALL types if selected */ ''}
            ${isSelected && !readOnly ? `ring-2 ${ringColor} z-20` : 'hover:ring-1 hover:ring-purple-300'}
            ${/* Rounded corners for better appearance */ 'rounded-sm'}
         `}
            data-block-id={block.id}
        >
            {isSelected && !readOnly && (
                <React.Fragment>
                    {/* Remove old label logic, logic is now in FloatingToolbar */}

                    {/* Floating Toolbar with new Handler */}
                    <FloatingToolbar
                        element={block}
                        onEdit={() => onSelectElement && onSelectElement(block.id)}
                        onDelete={() => onDeleteElement && onDeleteElement(block.id)}
                        onDuplicate={() => onDuplicateElement && onDuplicateElement(block.id)}
                    />
                </React.Fragment>
            )}

            {renderContent()}
        </div>
    );
};
