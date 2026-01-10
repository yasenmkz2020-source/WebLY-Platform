import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { BlockRenderer } from './BlockRenderer';
import { Trash2, PlusCircle } from 'lucide-react';
import { FunnelBlock } from '../../types';

interface EditorCanvasProps {
    elements: FunnelBlock[];
    onSelectElement: (id: string) => void;
    selectedId: string | null;
    onDeleteElement: (id: string) => void;
    onUpdateElement?: (id: string, updates: Partial<FunnelBlock>) => void;
    onDuplicateElement?: (id: string) => void;
    viewMode: 'desktop' | 'mobile';
}

// --- HELPER: CONVERT URLS TO EMBEDS ---
const getEmbedSrc = (url: string, type: string) => {
    if (!url) return '';

    if (type === 'video') {
        // Handle YouTube
        if (url.includes('youtube.com/watch') || url.includes('youtu.be')) {
            const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
            return `https://www.youtube.com/embed/${videoId}`;
        }
        // Handle Vimeo
        if (url.includes('vimeo.com')) {
            const videoId = url.split('/').pop();
            return `https://player.vimeo.com/video/${videoId}`;
        }
    }
    // Return original for others (or add Image proxies if needed later)
    return url;
};

// --- FULL LOCAL RENDERER ---
const LocalRecursiveRenderer = ({ element, onSelect }: { element: any, onSelect: any }) => {
    const { setNodeRef, isOver } = useDroppable({
        id: element.id,
        data: { type: element.type, element: element }
    });

    // Styles
    const hoverStyle = isOver ? "outline-2 outline-blue-500 bg-blue-50/50" : "hover:outline-1 hover:outline-gray-300";
    const baseClass = `relative transition-all duration-200 cursor-pointer ${hoverStyle}`;

    if (!element) return null;

    // Render Logic based on Type
    const renderContent = () => {
        switch (element.type) {
            case 'text':
            case 'paragraph':
                return <p className="p-2 text-base">{element.content.innerText || "New Paragraph"}</p>;

            case 'headline':
                return <h1 className="p-2 text-4xl font-bold">{element.content.innerText || "New Headline"}</h1>;

            case 'subheadline':
                return <h3 className="p-2 text-xl font-semibold text-gray-600">{element.content.innerText || "Subheadline"}</h3>;

            case 'video':
                // Helper to convert YouTube watch links to embed links
                const getEmbedUrl = (url: string) => {
                    if (!url) return '';
                    try {
                        if (url.includes('youtube.com/watch') || url.includes('youtu.be')) {
                            const vId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
                            return `https://www.youtube.com/embed/${vId}`;
                        }
                    } catch (e) {
                        return url;
                    }
                    return url;
                };

                return (
                    <div className="w-full aspect-video flex relative overflow-hidden rounded-md bg-black">
                        {element.content.src ? (
                            <iframe
                                src={getEmbedUrl(element.content.src)}
                                className="w-full h-full pointer-events-none border-none aspect-video"
                                allowFullScreen
                            />
                        ) : (
                            <div className="w-full aspect-video flex items-center justify-center text-gray-500">
                                No Video Source
                            </div>
                        )}
                        {/* Overlay to catch clicks for selection */}
                        <div className="absolute inset-0 bg-transparent" />
                    </div>
                );

            case 'image':
                return (
                    <div className="w-full relative group">
                        {element.content.src ? (
                            <img src={element.content.src} alt="element" className="w-full h-auto object-cover rounded" />
                        ) : (
                            <div className="w-full min-h-[150px] bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400">
                                🖼️ Image Placeholder
                            </div>
                        )}
                    </div>
                );

            case 'button':
                return (
                    <div className="p-2 flex justify-center">
                        <button className="px-6 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition">
                            {element.content.innerText || "Click Me"}
                        </button>
                    </div>
                );

            // --- CONTAINERS ---
            case 'section':
                return (
                    <div className={`w-full min-h-[150px] py-10 px-4 border border-dashed border-gray-300 bg-white relative`}>
                        <span className="absolute top-0 left-0 text-[9px] text-gray-300 p-1 uppercase tracking-widest pointer-events-none">Section</span>
                        {(!element.content || element.content.length === 0) && <div className="text-center text-gray-300 py-4 pointer-events-none">Drop Rows Here</div>}
                        <RecursiveContainer content={element.content} onSelect={onSelect} />
                    </div>
                );

            case 'row':
                return (
                    <div className={`w-full flex flex-wrap min-h-[75px] my-2 relative outline outline-1 outline-blue-100`}>
                        <RecursiveContainer content={element.content} onSelect={onSelect} />
                    </div>
                );

            case 'column':
            case 'two-columns':
                return (
                    <div style={{ flex: 1 }} className={`min-w-[50px] min-h-[50px] p-2 outline outline-1 outline-transparent`}>
                        <RecursiveContainer content={element.content} onSelect={onSelect} />
                    </div>
                );

            default:
                return <div className="p-2 text-red-400 text-xs border border-red-200">Unknown: {element.type}</div>;
        }
    };

    return (
        <div
            ref={setNodeRef}
            id={element.id}
            style={element.styles}
            className={baseClass}
            onClick={(e) => onSelect(e, element)} // <--- CRITICAL: Enables Editing
        >
            {renderContent()}
        </div>
    );
};

// Updated Container to pass onSelect down
const RecursiveContainer = ({ content, onSelect }: { content: any, onSelect: any }) => {
    if (!content || !Array.isArray(content)) return null;
    return (
        <>
            {content.map((child: any) => (
                <LocalRecursiveRenderer key={child.id} element={child} onSelect={onSelect} />
            ))}
        </>
    );
};

export const EditorCanvas = ({ elements, onSelectElement, selectedId, onDeleteElement, onUpdateElement, onDuplicateElement, viewMode }: EditorCanvasProps) => {
    const safeElements = elements || [];
    const { setNodeRef, isOver } = useDroppable({
        id: 'funnel-editor-canvas',
    });

    return (
        <div
            ref={setNodeRef}
            id="funnel-editor-canvas"
            className={`
                transition-all duration-300 ease-in-out mx-auto bg-white shadow-xl
                ${viewMode === 'mobile'
                    ? 'w-[375px] min-h-[667px] h-fit border-x-12 border-y-12 border-slate-800 rounded-[3rem] my-8 overflow-hidden relative'
                    : 'w-full min-h-[100vh] pb-40 rounded-sm'}
                ${isOver ? 'bg-purple-50 ring-4 ring-purple-100' : ''}
            `}
        >
            {/* --- DEBUG OVERLAY REMOVED --- */}

            {/* --- THE FIX: RENDER LOCAL ELEMENTS --- */}
            {safeElements.length > 0 ? (
                <div className={`flex flex-col relative h-full ${viewMode === 'mobile' ? 'pt-14 px-2 pb-10' : ''}`}>
                    {safeElements.map((element) => (
                        <div key={element.id} className="relative group/top">
                            {/* USE LOCAL RENDERER */}
                            <LocalRecursiveRenderer
                                element={element}
                                onSelect={(e: React.MouseEvent, el: any) => {
                                    e.stopPropagation();
                                    console.log("🖱️ Selected Element:", el.type, el.id);
                                    onSelectElement(el.id);
                                }}
                            />

                            {/* Top Level Delete Action Backup */}
                            {selectedId === element.id && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteElement(element.id);
                                    }}
                                    className="absolute -left-12 top-4 bg-white text-red-500 border border-slate-200 p-2 rounded-full shadow-md hover:bg-red-50 z-50 transition-all hover:scale-110 opacity-0 group-hover/top:opacity-100"
                                    title="Delete Section"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                /* --- EMPTY STATE PLACEHOLDER --- */
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center mx-4 my-auto max-w-full mt-20">
                    <div className="text-slate-400 mb-2">
                        <PlusCircle size={32} className="mx-auto mb-2 opacity-50" />
                        <span className="font-bold">ابدأ البناء (Start Building)</span>
                    </div>
                    <p className="text-xs text-slate-400">اسحب "قسم" هنا للبدء (Drag a Section here)</p>
                </div>
            )}
        </div>
    );
};
