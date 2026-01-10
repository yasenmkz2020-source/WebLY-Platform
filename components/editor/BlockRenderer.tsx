"use client";
import React from 'react';
import { useDndContext, useDroppable } from '@dnd-kit/core';
import * as Icons from 'lucide-react';
import { VideoElement } from './elements/VideoElement';
import { ImageElement } from './elements/ImageElement';
import { TextElement } from './elements/TextElement';
import { HeadlineElement } from './elements/HeadlineElement';
import { SubheadlineElement } from './elements/SubheadlineElement';
import { ParagraphElement } from './elements/ParagraphElement';
import { ButtonElement } from './elements/ButtonElement';
import { FormContainerElement } from './elements/FormContainerElement';
import { SectionElement } from './elements/SectionElement';
import { RowElement } from './elements/RowElement';
import { CountdownElement } from './elements/CountdownElement';
import { FaqElement } from './elements/FaqElement';
import { ContentBoxElement } from './elements/ContentBoxElement';
import { HtmlElement } from './elements/HtmlElement';
import { AudioElement } from './elements/AudioElement';
import { DividerElement } from './elements/DividerElement';
import { SocialShareElement } from './elements/SocialShareElement';
import { IconElement } from './elements/IconElement';
import { FormInputElement } from './elements/FormInputElement';
import { FunnelBlock } from '../../types';
import { CheckoutFormElement } from './elements/CheckoutFormElement';
import { FloatingToolbar } from './FloatingToolbar';
import { CheckCircle2 } from 'lucide-react';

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

    const typeLower = block.type?.toLowerCase() || 'text';
    let ringColor = 'ring-orange-500';
    if (typeLower === 'section') ringColor = 'ring-green-500';
    else if (typeLower.includes('row')) ringColor = 'ring-blue-500';

    const isContainer = ['section', 'row', 'row-1', 'row-2', 'row-3', 'container', 'form-container'].includes(typeLower);

    const { setNodeRef } = useDroppable({
        id: isContainer ? `wrapper-${block.id}` : block.id,
        disabled: isContainer || !!readOnly,
        data: { type: block.type, isLeaf: !isContainer }
    });

    const { over } = useDndContext();
    const isOver = over?.id === block.id;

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

        const contentProps = { content: block.content, style: block.style };

        switch (typeLower) {
            case 'headline': return <HeadlineElement block={block} />;
            case 'subheadline': return <SubheadlineElement block={block} />;
            case 'paragraph': return <ParagraphElement block={block} />;
            case 'text': return <TextElement block={block} />;

            case 'audio':
                return <AudioElement block={block} />;

            case 'list':
            case 'bullet-list': {
                const items = Array.isArray(block.content) ? block.content : (typeof block.content === 'string' ? [block.content] : ['Item 1', 'Item 2', 'Item 3']);
                const iconName = block.style?.listIcon || 'CheckCircle';
                // @ts-ignore
                const ListIcon = Icons[iconName] || Icons.CheckCircle;

                return (
                    <ul
                        className="list-none"
                        style={{
                            ...block.style,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: block.style?.gap || '8px'
                        }}
                    >
                        {items.map((item: any, i: number) => (
                            <li key={i} className="flex items-start gap-2">
                                <span style={{ color: block.style?.iconColor || 'black', marginTop: '4px', flexShrink: 0 }}>
                                    <ListIcon size={16} />
                                </span>
                                <span>
                                    {typeof item === 'string' ? item : JSON.stringify(item)}
                                </span>
                            </li>
                        ))}
                    </ul>
                );
            }

            case 'image':
                return <ImageElement block={block} />;

            case 'video':
                return <VideoElement block={block} isPreviewMode={isPreviewMode} />;

            case 'button':
                return <ButtonElement block={block} />;

            case 'checkout-form':
                return <CheckoutFormElement block={block} />;

            case 'form':
            case 'form-container':
                return (
                    <FormContainerElement {...commonProps}>
                        {Array.isArray(block.content) && block.content.map((child: any) => (
                            <BlockRenderer
                                key={child.id}
                                {...commonProps}
                                block={child}
                            />
                        ))}
                    </FormContainerElement>
                );

            case 'section':
            case 'container':
                return <SectionElement {...commonProps} />;

            case 'row':
            case 'row-1':
            case 'row-2':
            case 'row-3':
                return <RowElement {...commonProps} />;

            case 'countdown': return <CountdownElement block={block} />;
            case 'faq': return <FaqElement block={block} />;
            case 'content-box': return <ContentBoxElement block={block} />;
            case 'html': return <HtmlElement block={block} />;

            case 'divider': return <DividerElement {...commonProps} />;
            case 'social': return <SocialShareElement {...commonProps} />;
            case 'icon': return <IconElement {...commonProps} />;

            case 'column':
                return (
                    <div
                        style={{ ...block.style, flex: 1, minWidth: '50px', minHeight: '50px' }}
                        className="flex-1 flex flex-col p-2 relative outline-none"
                    >
                        {Array.isArray(block.content) && block.content.map((child: any) => (
                            <BlockRenderer
                                key={child.id}
                                {...commonProps}
                                block={child}
                            />
                        ))}
                        {(!block.content || block.content.length === 0) && (
                            <div className="p-4 text-center text-xs text-gray-300 border border-dashed rounded bg-slate-50">Empty Column</div>
                        )}
                    </div>
                );

            case 'input':
            case 'form-input':
                return <FormInputElement {...commonProps} />;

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
            ref={!isContainer ? setNodeRef : null}
            onClick={(e) => {
                e.stopPropagation();
                onSelectElement && onSelectElement(block.id);
            }}
            className={`relative transition-all duration-200 cursor-pointer group/block box-border
            ${isSelected && !readOnly ? `ring-2 ${ringColor} z-20` : 'hover:ring-1 hover:ring-purple-300'}
            ${isOver && !readOnly ? 'border-b-4 border-blue-500' : ''}
            rounded-sm
         `}
            data-block-id={block.id}
        >
            {isOver && !readOnly && (
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded-full z-50 pointer-events-none whitespace-nowrap shadow-sm">
                    Insert Here
                </div>
            )}

            {isSelected && !readOnly && (
                <FloatingToolbar
                    element={block}
                    onEdit={() => onSelectElement && onSelectElement(block.id)}
                    onDelete={() => onDeleteElement && onDeleteElement(block.id)}
                    onDuplicate={() => onDuplicateElement && onDuplicateElement(block.id)}
                />
            )}

            {renderContent()}
        </div>
    );
};
