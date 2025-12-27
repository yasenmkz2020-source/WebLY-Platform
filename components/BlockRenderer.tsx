'use client';

import React from 'react';
import {
    Eye, Save, ArrowRight as ArrowRightIcon, Undo, Redo,
    Monitor, Smartphone, Tablet, X, Move, Trash2, Plus,
    Image as ImageIcon, Type, Link as LinkIcon, Box,
    CreditCard, LayoutGrid, CheckCircle, Clock, ShoppingCart,
    Zap, Grid, Columns, Settings, Paintbrush, Sparkles, Video, Minus, FormInput, History, Play, TrendingUp, FileText,
    List, ToggleLeft, Timer, Percent, MapPin, Code, Youtube, MessageSquare, Quote, ShieldCheck, ShoppingBag, MousePointerClick, ChevronDown, Award, Book, Mail
} from 'lucide-react';
import { FunnelBlock } from './types';
import { FormInputBlock } from './blocks/FormInputBlock';
import { ButtonBlock } from './blocks/ButtonBlock';
import { FileDownloadBlock } from './blocks/FileDownloadBlock';
import { UpsellBlock } from './blocks/UpsellBlock';
import { HtmlEmbedBlock } from './blocks/HtmlEmbedBlock';
import { StableVideoEmbed } from './blocks/StableVideoEmbed';
import { RowRenderer } from './RowRenderer';
import { ErrorBoundary } from './ErrorBoundary';

// Specialized Element Components
import { TextElement } from './editor/elements/TextElement';
import { ButtonElement } from './editor/elements/ButtonElement';
import { ImageElement } from './editor/elements/ImageElement';
import { VideoElement } from './editor/elements/VideoElement';
import { FunnelFormBlock } from './editor/blocks/FunnelFormBlock';

// Shared Wrapper Component
export const BlockWrapperComponent = React.memo(({
    children,
    block,
    isSelected,
    onSelect,
    onDelete,
    isPreviewMode
}: {
    children: React.ReactNode;
    block: FunnelBlock;
    isSelected: boolean;
    onSelect: (e: React.MouseEvent) => void;
    onDelete: (e: React.MouseEvent) => void;
    isPreviewMode?: boolean;
}) => {
    if (isPreviewMode) {
        return <div className="relative">{children}</div>;
    }
    return (
        <div
            onClick={onSelect}
            className={`relative group p-2 mb-2 transition-all cursor-pointer border border-transparent rounded
                ${isSelected ? 'ring-2 ring-orange-500 bg-orange-50/50 z-20' : 'hover:ring-1 hover:ring-orange-300'}
            `}
        >
            {children}
            {isSelected && (
                <div className="absolute -top-5 left-0 bg-orange-500 text-white text-[10px] px-2 rounded-t font-bold flex items-center gap-2 z-30">
                    <span>{block.type}</span>
                    <span onClick={onDelete} className="cursor-pointer hover:text-red-200"><Trash2 size={10} /></span>
                </div>
            )}
        </div>
    );
});

interface BlockRendererProps {
    block: FunnelBlock;
    isSelected: boolean;
    onSelect: (e: React.MouseEvent) => void;
    onDelete: (e: React.MouseEvent) => void;
    now: number; // For countdown
    rowRendererProps?: any; // Avoiding circular dependency type mess, strictly this is RowRendererProps
    isPreviewMode?: boolean;
}

export const BlockRenderer = React.memo(({ block, isSelected, onSelect, onDelete, now, rowRendererProps, isPreviewMode = false }: BlockRendererProps) => {

    const renderContent = () => {
        switch (block.type) {
            case 'text':
            case 'paragraph':
            case 'headline':
                return <TextElement block={block} />;
            case 'button':
                return <ButtonElement block={block} />;
            case 'image':
                return <ImageElement block={block} />;
            case 'video':
                return <VideoElement block={block} isPreviewMode={isPreviewMode} />;

            case 'divider':
                return <hr style={block.style as any} className="border-t border-gray-200 my-4 w-full" />;
            case 'spacer':
                return <div style={{ height: block.style?.height || '20px', ...block.style } as any}></div>;
            case 'icon':
                return (
                    <div className={`text-${block.content.align || 'center'}`} style={block.style as any}>
                        <div className="inline-block">
                            {/* Placeholder for dynamic icon - normally would use a dynamic icon renderer */}
                            <Sparkles size={block.style?.fontSize ? parseInt(block.style.fontSize as string) : 48} color={block.style?.color} />
                        </div>
                    </div>
                );

            // --- FORM CONTAINER ---
            case 'form':
            case 'form-container' as any: // Cast because type might not be updated in TS yet
                return (
                    <div
                        className={`relative w-full border border-dashed border-violet-200 bg-violet-50/10 rounded-xl p-4 min-h-[100px] ${!isPreviewMode ? 'hover:border-violet-400' : 'border-transparent'}`}
                        style={block.style as any}
                    >
                        {/* Label */}
                        {!isPreviewMode && (
                            <div className="absolute top-0 right-0 bg-violet-100 text-violet-700 text-[9px] px-2 py-0.5 rounded-bl font-bold flex items-center gap-1 z-10 pointer-events-none">
                                <FormInput size={10} />
                                <span>Form</span>
                            </div>
                        )}

                        {/* Recursive Row Renderer for Children */}
                        {block.rows && block.rows.length > 0 ? (
                            rowRendererProps ? (
                                <RowRenderer {...rowRendererProps} rows={block.rows} />
                            ) : <div>Missing Row Props provided to BlockRenderer</div>
                        ) : (
                            !isPreviewMode && (
                                <div className="flex flex-col items-center justify-center p-6 text-violet-300">
                                    <FormInput size={32} className="mb-2 opacity-50" />
                                    <span className="text-xs">Drag Inputs & Buttons Here</span>
                                </div>
                            )
                        )}
                    </div>
                );

            // --- DESIGN ELEMENTS ---
            case 'accordion':
                return (
                    <div className="space-y-2" style={block.style as any}>
                        {block.content.questions?.map((q: any, i: number) => (
                            <div key={i} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                                <div className="p-4 flex justify-between items-center cursor-pointer bg-gray-50">
                                    <h4 className="font-bold">{q.q}</h4>
                                    <ChevronDown size={16} />
                                </div>
                                {q.isOpen && <div className="p-4 text-gray-600 border-t border-gray-100">{q.a}</div>}
                            </div>
                        ))}
                    </div>
                );
            case 'tabs':
                return (
                    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white" style={block.style as any}>
                        <div className="flex border-b border-gray-200 bg-gray-50">
                            {block.content.tabs?.map((tab: any, i: number) => (
                                <div key={i} className={`px-6 py-3 cursor-pointer font-medium ${tab.active ? 'bg-white border-t-2 border-violet-600 text-violet-600' : 'text-gray-500 hover:text-gray-800'}`}>
                                    {tab.label}
                                </div>
                            ))}
                        </div>
                        <div className="p-6">
                            {block.content.tabs?.find((t: any) => t.active)?.content}
                        </div>
                    </div>
                );
            case 'pricing-table':
                return (
                    <div className="bg-white p-6 rounded-xl border border-gray-200 text-center relative overflow-hidden" style={block.style as any}>
                        {block.content.isPopular && <div className="absolute top-0 right-0 bg-violet-600 text-white text-xs px-3 py-1 rounded-bl-lg font-bold">الأكثر طلباً</div>}
                        <h3 className="text-xl font-bold mb-2">{block.content.title}</h3>
                        <div className="text-3xl font-extrabold text-violet-600 mb-4 flex items-center justify-center gap-1">
                            <span className="text-lg text-gray-400 font-normal">{block.content.currency}</span>{block.content.price}
                        </div>
                        <ul className="space-y-3 mb-6 text-sm text-gray-600">
                            {block.content.features?.map((f: string, i: number) => (
                                <li key={i} className="flex items-center justify-center gap-2">
                                    <CheckCircle size={14} className="text-green-500" /> {f}
                                </li>
                            ))}
                        </ul>
                        <button className="w-full py-3 bg-violet-600 text-white rounded-lg font-bold hover:bg-violet-700 transition-colors">
                            {block.content.buttonText}
                        </button>
                    </div>
                );
            case 'testimonial':
                return (
                    <div className="p-6 bg-white border border-gray-100 rounded-xl relative" style={block.style as any}>
                        <Quote size={24} className="text-violet-200 absolute top-4 left-4" />
                        <p className="text-gray-600 mb-4 relative z-10">"{block.content.quote}"</p>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
                                {block.content.avatar ? <img src={block.content.avatar} alt={block.content.name} /> : <div className="w-full h-full flex items-center justify-center text-gray-400"><Type size={16} /></div>}
                            </div>
                            <div className="text-right">
                                <h4 className="font-bold text-sm">{block.content.name}</h4>
                                <p className="text-xs text-violet-500">{block.content.role}</p>
                            </div>
                            <div className="flex mr-auto text-yellow-400">
                                {Array.from({ length: 5 }).map((_, i) => <span key={i} className={i < (block.content.rating || 5) ? 'text-yellow-400' : 'text-gray-200'}>★</span>)}
                            </div>
                        </div>
                    </div>
                );
            case 'quote':
                return (
                    <div className="text-center px-8 py-4 border-l-4 border-violet-500 bg-gray-50 italic text-xl text-gray-700" style={block.style as any}>
                        "{block.content.text}"
                    </div>
                );
            case 'guarantee':
                return (
                    <div className="flex items-center justify-center gap-3 p-4 border-2 border-dashed border-green-500 bg-green-50 rounded-lg text-green-800" style={block.style as any}>
                        <ShieldCheck size={32} />
                        <div>
                            <h4 className="font-bold">ضمان ذهبي</h4>
                            <p className="text-sm">{block.content.text}</p>
                        </div>
                    </div>
                );
            case 'feature-block':
                return (
                    <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-gray-100" style={block.style as any}>
                        <div className="w-12 h-12 bg-violet-100 text-violet-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <Zap size={24} />
                        </div>
                        <h3 className="font-bold mb-2">{block.content.title}</h3>
                        <p className="text-gray-600 text-sm">{block.content.text}</p>
                    </div>
                );

            // --- INTERACTIVE / MARKETING ---
            case 'countdown':
                const timerStyle = block.content.timerStyle || 'classic';
                const deadline = block.content.deadline ? new Date(block.content.deadline).getTime() : now + 86400000; // Default 24h
                const diff = Math.max(0, deadline - now);
                const days = Math.floor(diff / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
                const hours = Math.floor((diff / (1000 * 60 * 60)) % 24).toString().padStart(2, '0');
                const mins = Math.floor((diff / 1000 / 60) % 60).toString().padStart(2, '0');
                const secs = Math.floor((diff / 1000) % 60).toString().padStart(2, '0');

                const { numberColor, labelColor, borderColor, color } = block.style as any || {};
                const effectiveNumberColor = numberColor || color;
                const effectiveLabelColor = labelColor || color;
                const lDays = block.content.labelDays || 'أيام';
                const lHours = block.content.labelHours || 'ساعات';
                const lMins = block.content.labelMinutes || 'دقائق';
                const lSecs = block.content.labelSeconds || 'ثواني';

                if (diff === 0) {
                    return (
                        <div className={`p-4 text-center font-bold text-xl text-red-500`} style={block.style as any}>
                            {block.content.endMessage || 'انتهى العرض!'}
                        </div>
                    );
                }

                if (timerStyle === 'circular') {
                    return (
                        <div className={`flex items-center justify-center gap-6 text-${block.content?.align || 'center'}`} style={block.style as any}>
                            {[lDays, lHours, lMins, lSecs].map((label, i) => (
                                <div key={i} className="flex flex-col items-center">
                                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 flex items-center justify-center text-xl font-bold relative" style={{ borderColor: borderColor || effectiveNumberColor, color: effectiveNumberColor }}>
                                        {[days, hours, mins, secs][i]}
                                        <div className="absolute inset-0 rounded-full border-4 border-gray-200/20" style={{ clipPath: 'inset(0 50% 0 0)' }}></div>
                                    </div>
                                    <span className="text-[10px] uppercase mt-2 opacity-70" style={{ color: effectiveLabelColor }}>{label}</span>
                                </div>
                            ))}
                        </div>
                    );
                }

                if (timerStyle === 'minimal') {
                    return (
                        <div className={`text-${block.content?.align || 'center'} font-mono text-3xl font-bold tracking-widest`} style={block.style as any}>
                            <span style={{ color: effectiveNumberColor }}>{days}</span><span style={{ color: effectiveLabelColor, fontSize: '0.5em' }}> {lDays} </span> :{' '}
                            <span style={{ color: effectiveNumberColor }}>{hours}</span><span style={{ color: effectiveLabelColor, fontSize: '0.5em' }}> {lHours} </span> :{' '}
                            <span style={{ color: effectiveNumberColor }}>{mins}</span><span style={{ color: effectiveLabelColor, fontSize: '0.5em' }}> {lMins} </span> :{' '}
                            <span style={{ color: effectiveNumberColor }}>{secs}</span><span style={{ color: effectiveLabelColor, fontSize: '0.5em' }}> {lSecs} </span>
                        </div>
                    );
                }

                return (
                    <div className="flex items-center justify-center gap-4 text-2xl font-mono font-bold py-4 dir-ltr" style={block.style as any}>
                        {[days, hours, mins, secs].map((t, i) => (
                            <div key={i} className="flex flex-col items-center">
                                <span style={{ color: effectiveNumberColor }} className="p-3 bg-white/10 rounded-lg backdrop-blur mb-1 border border-white/20 min-w-12 text-center">{t}</span>
                                <span style={{ color: effectiveLabelColor }} className="text-[10px] uppercase opacity-50">{[lDays, lHours, lMins, lSecs][i]}</span>
                            </div>
                        ))}
                    </div>
                );
            case 'progress-bar':
                return (
                    <div className="w-full" style={block.style as any}>
                        <div className="flex justify-between text-xs font-bold mb-1 opacity-80">
                            <span>{block.content.text}</span>
                            <span>{block.content.width}</span>
                        </div>
                        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-violet-600 transition-all duration-1000" style={{ width: block.content.width }}></div>
                        </div>
                    </div>
                );
            case 'map':
                return (
                    <div className="bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 relative overflow-hidden group" style={{ height: block.content.height || '300px', ...block.style } as any}>
                        <MapPin size={48} className="mb-2" />
                        <span className="absolute bottom-4 left-4 bg-white px-3 py-1 rounded shadow text-xs font-bold text-gray-700">{block.content.mapAddress}</span>
                        <div className="absolute inset-0 bg-gray-900/5 pointer-events-none border-4 border-white/50 m-2 rounded-lg border-dashed"></div>
                    </div>
                );

            // --- FORMS & FUNNEL ---
            case 'input':
            case 'textarea':
            case 'select':
            case 'checkbox':
            case 'radio':
                return (
                    <FormInputBlock block={block} />
                );
            case 'funnel-form':
                return (
                    <FunnelFormBlock block={block} isSelected={isSelected} />
                );
            case 'multi-step-form':
                return (
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center justify-center mb-6">
                            {block.content.steps?.map((step: string, i: number) => (
                                <React.Fragment key={i}>
                                    <div className={`flex flex-col items-center relative z-10`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${i === 0 ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-500'}`}>{i + 1}</div>
                                        <span className="text-xs font-medium text-gray-600">{step}</span>
                                    </div>
                                    {i < (block.content.steps?.length || 0) - 1 && <div className="w-12 h-[2px] bg-gray-200 mt-[-20px]"></div>}
                                </React.Fragment>
                            ))}
                        </div>
                        <div className="text-center p-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                            <p className="text-gray-400 text-sm">Form Step 1 Content Here</p>
                        </div>
                    </div>
                );
            case 'order-bump':
                return (
                    <div className="bg-red-50 border-2 border-dashed border-red-300 p-4 rounded-lg flex items-start gap-3" style={block.style as any}>
                        <div className="mt-1">
                            <input type="checkbox" className="w-5 h-5 rounded text-red-600 focus:ring-red-500 cursor-pointer" />
                        </div>
                        <div>
                            <h4 className="font-bold text-red-800 text-sm mb-1">نعم! أضف {block.content.bumpOffer?.product} إلى طلبي بـ ${block.content.bumpOffer?.price} فقط</h4>
                            <p className="text-xs text-red-600/80">{block.content.bumpOffer?.description}</p>
                        </div>
                        <div className="mr-auto animate-pulse">
                            <ShoppingBag className="text-red-400" size={20} />
                        </div>
                    </div>
                );
            case 'upsell-block':
                return (
                    <UpsellBlock block={block} />
                );
            case 'order-summary':
                return (
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200" style={block.style as any}>
                        <h4 className="font-bold border-b border-gray-200 pb-2 mb-3 text-sm">ملخص الطلب</h4>
                        {block.content.items?.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between text-sm mb-2">
                                <span>{item.name}</span>
                                <span className="font-bold">${item.price}</span>
                            </div>
                        ))}
                        <div className="border-t border-gray-200 pt-2 mt-2 flex justify-between font-bold">
                            <span>المجموع</span>
                            <span>${block.content.items?.reduce((a: number, b: any) => a + b.price, 0) || 0}</span>
                        </div>
                    </div>
                );

            // --- EMBEDS ---
            case 'html-embed':
                return (
                    <HtmlEmbedBlock code={block.content.code || ''} style={block.style} />
                );
            case 'pdf':
            case 'file':
                return (
                    <FileDownloadBlock block={block} />
                );
            case 'nested_group':
                if (!block.rows || !rowRendererProps) return <div>Empty Group</div>;
                return (
                    <div className="w-full">
                        <RowRenderer
                            {...rowRendererProps}
                            rows={block.rows}
                        />
                    </div>
                );

            default:
                return (
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded text-gray-400 text-center text-sm">
                        Unknown Block: {block.type}
                    </div>
                );
        }
    };

    return (
        <BlockWrapperComponent block={block} isSelected={isSelected} onSelect={onSelect} onDelete={onDelete} isPreviewMode={isPreviewMode}>
            <ErrorBoundary fallback={
                <div className="p-4 bg-gray-50 border border-gray-200 rounded text-center text-xs text-gray-500">
                    <p className="font-bold mb-1">تعذر تحميل العنصر</p>
                    <button onClick={onDelete} className="text-red-500 hover:text-red-700 underline">إزالة</button>
                </div>
            }>
                {renderContent()}
            </ErrorBoundary>
        </BlockWrapperComponent>
    );
});
