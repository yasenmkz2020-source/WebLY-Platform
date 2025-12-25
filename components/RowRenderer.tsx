
'use client';

import React from 'react';
import { FunnelRow, FunnelSection } from '../types';
import { BlockRenderer } from './BlockRenderer';

interface RowRendererProps {
    rows: FunnelRow[];
    sectionId: string;
    selectedRowId: string | null;
    selectedColumnId: string | null;
    selectedBlockId: string | null;
    isPreviewMode: boolean;
    now: number;
    onSelectRow: (e: React.MouseEvent, rowId: string, sectionId: string) => void;
    onSelectColumn: (e: React.MouseEvent, colId: string, rowId: string, sectionId: string) => void;
    onSelectBlock: (e: React.MouseEvent, blockId: string, sectionId: string) => void;
    onDeleteBlock: (e: React.MouseEvent) => void;
    onDrop: (e: React.DragEvent, sectionId: string, rowId?: string, colId?: string) => void;
    onHover?: (item: { id: string, type: 'section' | 'row' | 'column' | 'block' } | null) => void;
}

export const RowRenderer: React.FC<RowRendererProps> = React.memo(({
    rows,
    sectionId,
    selectedRowId,
    selectedColumnId,
    selectedBlockId,
    isPreviewMode,
    now,
    onSelectRow,
    onSelectColumn,
    onSelectBlock,
    onDeleteBlock,
    onDrop,
    onHover
}) => {
    if (!rows) return null;

    return (
        <div className="flex flex-col gap-4 relative min-h-[50px] p-2">
            {rows.map(row => (
                <div
                    key={row.id}
                    id={row.id} // Set ID for anchor
                    data-type="row"
                    onClick={(e) => onSelectRow(e, row.id, sectionId)}
                    onMouseOver={(e) => {
                        if (isPreviewMode) return;
                        e.stopPropagation();
                        if (selectedRowId === row.id) return; // Don't hover if selected
                        onHover && onHover({ id: row.id, type: 'row' });
                    }}
                    onMouseLeave={(e) => {
                        if (isPreviewMode) return;
                        // When leaving row, reset
                        onHover && onHover(null);
                    }}
                    onDragOver={(e) => {
                        if (isPreviewMode) return;
                        e.stopPropagation(); e.preventDefault();
                    }}
                    onDrop={(e) => {
                        if (isPreviewMode) return;
                        onDrop(e, sectionId, row.id)
                    }}
                    className={`relative group/row transition-all border-2 border-transparent p-6 md:p-[40px] min-h-[100px]
                        ${!isPreviewMode && 'hover:border-green-500'}
                        ${selectedRowId === row.id && !isPreviewMode ? 'border-green-500' : ''}
                    `}
                >
                    {/* Row Label */}
                    {!isPreviewMode && (
                        <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] px-1 rounded-bl opacity-0 group-hover/row:opacity-100 transition-opacity z-20 pointer-events-none">
                            الصف (Row)
                        </div>
                    )}

                    <div
                        className="flex flex-wrap items-start w-full relative"
                        style={{
                            gap: row.style?.gap || '0',
                            alignItems: row.style?.alignItems || 'flex-start',
                            padding: row.style?.padding,
                            margin: row.style?.margin
                        }}
                    >
                        {row.columns?.map(col => (
                            <div
                                key={col.id}
                                id={col.id} // Set ID for anchor
                                data-type="column"
                                onClick={(e) => onSelectColumn(e, col.id, row.id, sectionId)}
                                onMouseOver={(e) => {
                                    if (isPreviewMode) return;
                                    e.stopPropagation();
                                    if (selectedColumnId === col.id) return; // Don't hover if selected
                                    onHover && onHover({ id: col.id, type: 'column' });
                                }}
                                onMouseLeave={(e) => {
                                    if (isPreviewMode) return;
                                    onHover && onHover(null);
                                }}
                                onDragOver={(e) => {
                                    if (isPreviewMode) return;
                                    e.stopPropagation(); e.preventDefault();
                                }}
                                onDrop={(e) => {
                                    if (isPreviewMode) return;
                                    onDrop(e, sectionId, row.id, col.id)
                                }}
                                className={`relative flex-1 min-w-[50px] min-h-[50px] border border-transparent 
                                    ${!col.style?.padding ? 'p-2' : ''} 
                                    ${!isPreviewMode && 'border-dashed hover:border-gray-300'}
                                    ${selectedColumnId === col.id && !isPreviewMode ? 'border-gray-400 bg-gray-50' : ''}
                                `}
                                style={{
                                    padding: col.style?.padding
                                }}
                            >
                                {col.blocks?.map(block => (
                                    <div
                                        key={block.id}
                                        id={block.id} // Set ID for anchor
                                        className={`relative rounded-sm mb-2 ${!isPreviewMode ? 'group/block hover:outline-2 hover:outline-orange-400' : ''}`}
                                        onMouseOver={(e) => {
                                            if (isPreviewMode) return;
                                            e.stopPropagation();
                                            if (selectedBlockId === block.id) return; // Don't hover if selected
                                            onHover && onHover({ id: block.id, type: 'block' });
                                        }}
                                        onMouseLeave={(e) => {
                                            if (isPreviewMode) return;
                                            onHover && onHover(null);
                                        }}
                                    >
                                        {/* Block Label (Orange) */}
                                        {!isPreviewMode && (
                                            <div className="absolute -top-3 left-0 bg-orange-400 text-white text-[9px] px-1 rounded-t opacity-0 group-hover/block:opacity-100 transition-opacity z-30 pointer-events-none">
                                                {block.type}
                                            </div>
                                        )}
                                        <BlockRenderer
                                            block={block}
                                            isSelected={selectedBlockId === block.id && !isPreviewMode}
                                            onSelect={(e) => onSelectBlock(e, block.id, sectionId)}
                                            onDelete={onDeleteBlock}
                                            now={now}
                                            isPreviewMode={isPreviewMode}
                                            // Pass recursive props for nested layouts
                                            rowRendererProps={{
                                                sectionId,
                                                selectedRowId,
                                                selectedColumnId,
                                                selectedBlockId,
                                                isPreviewMode,
                                                now,
                                                onSelectRow,
                                                onSelectColumn,
                                                onSelectBlock,
                                                onDeleteBlock,
                                                onDrop,
                                                onHover // Pass down
                                            }}
                                        />
                                    </div>
                                ))}
                                {(!col.blocks || col.blocks.length === 0) && !isPreviewMode && (
                                    <div className="h-full w-full flex items-center justify-center text-gray-300 text-xs py-4">
                                        اسحب عنصراً هنا
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
});
