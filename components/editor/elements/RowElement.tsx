import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { BlockRenderer } from '../BlockRenderer';
import { FunnelBlock } from '../../types';

interface RowElementProps {
    block: FunnelBlock;
    selectedId?: string | null;
    readOnly?: boolean;
    onSelectElement?: (id: string) => void;
    onUpdateElement?: (id: string, updates: Partial<FunnelBlock>) => void;
    onDeleteElement?: (id: string) => void;
    onDuplicateElement?: (id: string) => void;
}

const Column = ({ id, children, width, readOnly }: any) => {
    const { setNodeRef, isOver } = useDroppable({
        id: id,
        disabled: !!readOnly,
        data: { type: 'column' }
    });

    return (
        <div
            ref={readOnly ? null : setNodeRef}
            style={{ width }}
            className={`
                flex flex-col transition-all
                ${!readOnly ? 'min-h-[100px] border border-dashed p-3 rounded-md gap-3' : ''}
                ${!readOnly && isOver ? 'bg-blue-50 border-blue-500 scale-[1.01]' : !readOnly ? 'border-slate-300 bg-slate-50/50 hover:border-blue-300' : ''}
            `}
        >
            {children && React.Children.count(children) > 0 ? children : (
                !readOnly && (
                    <div className="h-full flex flex-col items-center justify-center pointer-events-none text-slate-300">
                        <span className="text-xs font-medium">Drop Content</span>
                    </div>
                )
            )}
        </div>
    );
};

export const RowElement = ({ block, selectedId, readOnly, onSelectElement, onUpdateElement, onDeleteElement, onDuplicateElement }: RowElementProps) => {
    const { id, type, content, style: styles = {} } = block;

    const renderChildren = (children: any) => {
        if (!children || !Array.isArray(children)) return null;
        return children.map((el: any) => (
            <BlockRenderer
                key={el.id}
                block={el}
                selectedId={selectedId}
                readOnly={readOnly}
                onSelectElement={onSelectElement}
                onUpdateElement={onUpdateElement}
                onDeleteElement={onDeleteElement}
                onDuplicateElement={onDuplicateElement}
            />
        ));
    };

    // Helper for Visibility Classes
    const getVisibilityClass = () => {
        let classes = '';
        if (styles.hideMobile) classes += ' max-md:hidden';
        if (styles.hideDesktop) classes += ' md:hidden';
        return classes;
    };

    const bgStyle = styles.backgroundImage
        ? { backgroundImage: `url(${styles.backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        : {};

    return (
        <div id={id}
            className={`w-full flex justify-between gap-4 relative ${!readOnly ? 'my-2 group' : ''} ${getVisibilityClass()}`}
            style={{
                // Layout
                paddingTop: styles.paddingTop,
                paddingBottom: styles.paddingBottom,
                paddingLeft: styles.paddingLeft,
                paddingRight: styles.paddingRight,
                marginTop: styles.marginTop,
                marginBottom: styles.marginBottom,

                // Decoration
                backgroundColor: styles.backgroundColor || 'transparent',
                ...bgStyle,
                boxShadow: styles.boxShadow || 'none',
                borderRadius: styles.borderRadius || '0px',

                // Border
                borderStyle: styles.borderStyle || 'none',
                borderWidth: styles.borderWidth || '0px',
                borderColor: styles.borderColor || 'transparent',
            }}
        >

            {!readOnly && (
                <div className="absolute -left-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                    <div className="bg-slate-800 text-white text-[9px] font-bold px-1 py-3 rounded-l writing-vertical flex items-center gap-1 cursor-grab active:cursor-grabbing shadow-sm">
                        ROW
                    </div>
                </div>
            )}

            {type === 'row-2' && (
                <>
                    <Column id={`${id}-col1`} width="49%" readOnly={readOnly}>
                        {renderChildren(content?.col1)}
                    </Column>
                    <Column id={`${id}-col2`} width="49%" readOnly={readOnly}>
                        {renderChildren(content?.col2)}
                    </Column>
                </>
            )}
            {type === 'row-3' && (
                <>
                    <Column id={`${id}-col1`} width="32%" readOnly={readOnly}>
                        {renderChildren(content?.col1)}
                    </Column>
                    <Column id={`${id}-col2`} width="32%" readOnly={readOnly}>
                        {renderChildren(content?.col2)}
                    </Column>
                    <Column id={`${id}-col3`} width="32%" readOnly={readOnly}>
                        {renderChildren(content?.col3)}
                    </Column>
                </>
            )}
            {type === 'row-1' && (
                <Column id={`${id}-col1`} width="100%" readOnly={readOnly}>
                    {Array.isArray(content)
                        ? renderChildren(content)
                        : renderChildren(content?.col1)
                    }
                </Column>
            )}
        </div>
    );
};
