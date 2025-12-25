import React from 'react';
import { FunnelBlock, FunnelRow, FunnelSection } from '../../types';
import { FormInput } from 'lucide-react';
import { BlockRenderer } from '../../BlockRenderer';

interface FormContainerProps {
    block: FunnelBlock;
    isPreviewMode: boolean;
    rowRendererProps?: any; // To pass down drop handlers
}

export const FormContainer: React.FC<FormContainerProps> = ({ block, isPreviewMode, rowRendererProps }) => {
    // Form Container acts like a mini-section/row that accepts Inputs and Buttons
    // Usually it needs a way to render children blocks.
    // The current data structure for 'blocks' is flat usually, unless we use 'nested_group'.
    // To support "Dropping inside Form", we might need to treat this block as having 'rows' or 'blocks'.
    // Given the prompt: "Children: Allow dropping 'Input' and 'Submit Button' elements inside it."

    // We will assume `block.content.blocks` or `block.rows` exists.
    // Let's use `block.blocks` if we change the type definition or reuse `nested_group` logic.
    // For now, let's look at `nested_group`. `nested_group` uses `rows`. 
    // If FormContainer is just a visual wrapper around inputs, it should probably be `type: 'form'` and have `rows`.

    const childrenRows = block.rows || [];

    return (
        <div
            className="w-full border-2 border-dashed border-violet-200 bg-violet-50/30 rounded-xl p-4 relative min-h-[100px]"
            style={block.style as any}
        >
            {/* Label for Editor */}
            {!isPreviewMode && (
                <div className="absolute top-0 right-0 bg-violet-200 text-violet-800 text-[10px] px-2 py-0.5 rounded-bl font-bold flex items-center gap-1 z-10 pointer-events-none">
                    <FormInput size={10} />
                    <span>نموذج (Form)</span>
                </div>
            )}

            {childrenRows.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-violet-400 py-8">
                    <FormInput size={32} className="mb-2 opacity-50" />
                    <span className="text-xs">اسحب حقول الإدخال أو الأزرار هنا</span>
                </div>
            ) : (
                // Use RowRenderer to render children if it follows row/col structure
                // OR if it's just a list of blocks, we need a BlockList renderer.
                // Assuming it reuses Row structure for layout flexibility:
                <div className="w-full">
                    {/* We need to import RowRenderer but prevent circular dependency loop if possible. 
                        In BlockRenderer, we already handle 'nested_group' via RowRenderer. 
                        We can do the same here if we pass the props.
                    */}
                    {/* Render Children */}
                </div>
            )}
            {/* 
                Since we can't easily import RowRenderer here without circular dependency issues (Row->Block->Form->Row), 
                we rely on the parent BlockRenderer to pass a render callback or component.
                In `nested_group`, BlockRenderer does this:
                 <RowRenderer {...rowRendererProps} rows={block.rows} />
                
                So we should probably NOT create a separate component file if it needs RowRenderer, 
                OR we accept RowRenderer as a prop.
            */}
        </div>
    );
};
