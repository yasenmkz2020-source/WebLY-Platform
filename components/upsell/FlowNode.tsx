import React from 'react';
import { FlowNode } from '../../upsellTypes';
import { Settings, FileText, PlayCircle, GitBranch, XCircle, CheckCircle, MoreHorizontal } from 'lucide-react';

interface FlowNodeProps {
    node: FlowNode;
    selected: boolean;
    onMouseDown: (e: React.MouseEvent) => void;
    onConnectStart?: (handleType: 'next' | 'alt') => void;
}

export const FlowNodeComponent: React.FC<FlowNodeProps> = ({ node, selected, onMouseDown, onConnectStart }) => {

    // Updated Styles matching request:
    // Page Node: Orange tint
    // Condition Node: Diamond-ish or distinct, Blue tint
    // Start Node: Green

    const getStyles = () => {
        switch (node.type) {
            case 'START': return 'bg-green-600 text-white border-green-700 w-[220px] rounded-xl';
            case 'PAGE': return 'bg-white text-gray-900 border-orange-500 w-[220px] rounded-xl';
            case 'CONDITION': return 'bg-white text-gray-900 border-blue-500 w-[180px] h-[180px] rotate-45 rounded-lg flex items-center justify-center';
            default: return 'bg-white border-gray-200 w-[220px] rounded-xl';
        }
    };

    const isDiamond = node.type === 'CONDITION';

    return (
        <div
            className={`absolute shadow-lg border-2 cursor-grab active:cursor-grabbing transition-all select-none
                ${getStyles()}
                ${selected ? 'ring-4 ring-violet-500/30 shadow-xl scale-105' : ''}
            `}
            style={{
                left: node.position.x,
                top: node.position.y,
                zIndex: selected ? 50 : 10
            }}
            onMouseDown={onMouseDown}
        >
            {/* CONTENT RENDERER */}
            {isDiamond ? (
                // --- DIAMOND NODE (Condition) ---
                <div className="rotate-[-45deg] flex flex-col items-center justify-center w-full h-full p-2 text-center pointer-events-none">
                    <GitBranch size={24} className="text-blue-500 mb-1" />
                    <span className="font-bold text-xs text-gray-800 leading-tight">
                        {node.data.conditionType === 'DECLINED' ? 'إذا رفض؟' : 'شرط'}
                    </span>
                </div>
            ) : (
                // --- RECTANGLE NODE (Start / Page) ---
                <>
                    {/* Header */}
                    <div className={`p-3 border-b flex items-center justify-between
                        ${node.type === 'START' ? 'border-green-500/30' : 'border-gray-100 bg-orange-50 rounded-t-lg'}
                    `}>
                        <div className="flex items-center gap-2 font-bold text-sm">
                            {node.type === 'START' ? <PlayCircle size={16} /> : <FileText size={16} className="text-orange-600" />}
                            <span className="truncate max-w-[140px]">
                                {node.data.label || 'صفحة'}
                            </span>
                        </div>
                        {node.type !== 'START' && <Settings size={14} className="opacity-50" />}
                    </div>

                    {/* Body */}
                    <div className="p-3 text-xs">
                        {node.type === 'START' ? (
                            <div className="opacity-80">نقطة انطلاق القمع</div>
                        ) : (
                            <div className="flex justify-between items-center text-gray-500">
                                <span className="flex items-center gap-1"><MoreHorizontal size={12} /> التفاصيل</span>
                                <span className="font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{node.data.price || 0} $</span>
                            </div>
                        )}
                    </div>
                </>
            )}


            {/* --- CONNECTION HANDLES --- */}

            {/* Input (Top / Top-Left for Diamond) */}
            {node.type !== 'START' && (
                <div className={`absolute w-3 h-3 bg-gray-300 border border-white rounded-full z-20
                    ${isDiamond ? '-top-1.5 -left-1.5' : '-top-1.5 left-1/2 -translate-x-1/2'}
                `}></div>
            )}

            {/* Output NEXT (Right / Top-Right for Diamond) */}
            <div
                className={`absolute w-6 h-6 bg-green-500 border-2 border-white rounded-full cursor-crosshair hover:scale-110 flex items-center justify-center text-white z-20 transition-transform
                    ${isDiamond ? '-top-3 -right-3' : 'top-1/2 -right-3 -translate-y-1/2'}
                `}
                onMouseDown={(e) => { e.stopPropagation(); onConnectStart && onConnectStart('next'); }}
                title="نعم / التالي"
            >
                {isDiamond ? <CheckCircle size={12} /> : <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
            </div>

            {/* Output ALT (Bottom / Bottom-Right for Diamond) */}
            {isDiamond && (
                <div
                    className="absolute -bottom-3 -right-3 w-6 h-6 bg-red-500 border-2 border-white rounded-full cursor-crosshair hover:scale-110 flex items-center justify-center text-white z-20 transition-transform"
                    onMouseDown={(e) => { e.stopPropagation(); onConnectStart && onConnectStart('alt'); }}
                    title="لا / بديل"
                >
                    <XCircle size={12} />
                </div>
            )}

        </div>
    );
};
