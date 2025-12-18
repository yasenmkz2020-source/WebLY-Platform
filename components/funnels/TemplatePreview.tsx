import React, { useState } from 'react';
import { Smartphone, Monitor, X, ExternalLink } from 'lucide-react';

interface TemplatePreviewProps {
    isOpen: boolean;
    onClose: () => void;
    url: string;
    image: string;
    title: string;
    description?: string;
    onSelect: () => void;
}

export const TemplatePreview: React.FC<TemplatePreviewProps> = ({ isOpen, onClose, url, image, title, description, onSelect }) => {
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-10000 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in" dir="rtl">
            <div className="bg-slate-50 w-full h-full max-w-[1200px] max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col items-center">
                {/* Header */}
                <div className="w-full bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-4">
                        <h3 className="font-bold text-lg text-slate-800">{title}</h3>
                        <div className="bg-slate-100 p-1 rounded-lg flex gap-1">
                            <button
                                onClick={() => setViewMode('desktop')}
                                className={`p-2 rounded-md transition-all ${viewMode === 'desktop' ? 'bg-white shadow-sm text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                <Monitor size={20} />
                            </button>
                            <button
                                onClick={() => setViewMode('mobile')}
                                className={`p-2 rounded-md transition-all ${viewMode === 'mobile' ? 'bg-white shadow-sm text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                <Smartphone size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-brand-600 flex items-center gap-1 text-sm font-bold px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors">
                            <ExternalLink size={16} />
                            فتح في نافذة جديدة
                        </a>
                        <button onClick={onSelect} className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-purple-200">
                            استخدام هذا القالب
                        </button>
                        <button onClick={onClose} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Preview Area */}
                <div className="w-full flex-1 bg-slate-100 p-8 overflow-y-auto flex flex-col justify-start items-center gap-8">
                    <div
                        className={`transition-all duration-500 ease-in-out bg-white shadow-2xl overflow-hidden border-8 border-slate-800 relative
                            ${viewMode === 'mobile' ? 'w-[375px] h-full rounded-[3rem]' : 'w-full h-full rounded-xl border-t-20'}
                        `}
                    >
                        {/* Mobile Camera Notch */}
                        {viewMode === 'mobile' && (
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-slate-800 rounded-b-xl z-10"></div>
                        )}

                        <img
                            src={image}
                            className="w-full h-full object-cover object-top"
                            alt="Template Preview"
                        />
                    </div>

                    {/* Metadata below image */}
                    <div className="text-center max-w-lg shrink-0 pb-8">
                        <h3 className="text-xl font-bold text-slate-800 mb-2">{title}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
                    </div>
                </div>

                {/* Metadata below image */}

            </div>
        </div>

    );
};
