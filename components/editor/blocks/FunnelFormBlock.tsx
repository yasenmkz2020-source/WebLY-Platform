'use client';

import React from 'react';
import FunnelForm from '@/components/funnel/FunnelForm';
import { useEditor } from '@/components/editor/EditorContext';
import { FunnelBlock } from '@/types';
import { ClipboardList } from 'lucide-react';

interface FunnelFormBlockProps {
    block: FunnelBlock;
    isSelected?: boolean;
}

export const FunnelFormBlock: React.FC<FunnelFormBlockProps> = ({ block, isSelected }) => {
    const { state } = useEditor();
    const { funnel, isPreviewMode } = state;

    // Default values if funnel data isn't fully loaded
    const funnelId = funnel?.id || 'demo-funnel';
    // In editor context, we might not have the real ownerID easily available if it's not in FunnelData. 
    // Assuming 'owner-id-placeholder' which won't submit successfully but is fine for display.
    const ownerId = 'owner-id-placeholder';

    const type = funnel?.type || 'lead';
    const headline = funnel?.headline || (type === 'sale' ? 'إتمام الطلب' : 'سجل اهتمامك');

    // Append price to title if it's a sale
    const finalTitle = headline + (type === 'sale' && funnel?.price ? ` (${funnel.price} د.ل)` : '');

    const isEditor = !isPreviewMode;

    if (isEditor) {
        return (
            <div className={`relative w-full border-2 border-dashed border-purple-200 bg-purple-50/30 rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition-all duration-200 select-none cursor-pointer group hover:border-purple-300 hover:bg-purple-50 ${isSelected ? 'ring-2 ring-purple-500 border-purple-500' : ''}`}>
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm text-purple-500 group-hover:text-purple-600 group-hover:scale-110 transition-all">
                    <ClipboardList size={32} />
                </div>
                <div className="text-center space-y-1">
                    <h3 className="font-bold text-slate-700">استمارة القمع ({type === 'sale' ? 'بيع' : 'جمع بيانات'})</h3>
                    <p className="text-xs text-slate-500 max-w-[200px] mx-auto line-clamp-2">
                        {finalTitle}
                    </p>
                </div>
                <div className="absolute top-3 left-3 px-2 py-1 bg-white border border-slate-100 rounded text-[10px] text-slate-400 font-mono shadow-sm">
                    Read Only
                </div>
            </div>
        );
    }

    return (
        <div className={`relative w-full transition-all duration-200 ${isSelected ? 'ring-2 ring-purple-500 rounded-2xl' : ''}`}>
            <FunnelForm
                funnelId={funnelId}
                ownerId={ownerId}
                type={type}
                title={finalTitle}
            />
        </div>
    );
};
