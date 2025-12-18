import React from 'react';
import { Mail, Check, Star } from 'lucide-react';

interface Template {
    id: string;
    name: string;
    thumbnail: string; // Color or image placeholder
    category: string;
}

const templates: Template[] = [
    { id: '1', name: 'Welcome Classic', thumbnail: 'bg-blue-100', category: 'Welcome' },
    { id: '2', name: 'Modern Onboarding', thumbnail: 'bg-purple-100', category: 'Welcome' },
    { id: '3', name: 'E-commerce Sale', thumbnail: 'bg-orange-100', category: 'Sales' },
    { id: '4', name: 'Newsletter Minimal', thumbnail: 'bg-slate-100', category: 'Newsletter' },
    { id: '5', name: 'Urgent Alert', thumbnail: 'bg-red-100', category: 'Notifications' },
    { id: '6', name: 'Feedback Request', thumbnail: 'bg-green-100', category: 'Feedback' },
];

interface EmailTemplateGalleryProps {
    onSelect: (templateId: string) => void;
    onClose: () => void;
}

export const EmailTemplateGallery: React.FC<EmailTemplateGalleryProps> = ({ onSelect, onClose }) => {
    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">معرض قوالب البريد الإلكتروني</h2>
                        <p className="text-slate-500 text-sm">اختر قالباً للبدء به في حملتك</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <span className="text-xl font-bold">&times;</span>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {templates.map((template) => (
                            <div
                                key={template.id}
                                className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-purple-300 transition-all cursor-pointer relative"
                                onClick={() => onSelect(template.id)}
                            >
                                {/* Thumbnail Mockup */}
                                <div className={`h-40 ${template.thumbnail} flex items-center justify-center relative`}>
                                    <Mail size={48} className="text-white/50" />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                        <button className="bg-white text-purple-600 px-4 py-2 rounded-lg font-bold shadow-sm transform translate-y-2 group-hover:translate-y-0 transition-all">
                                            استخدام القالب
                                        </button>
                                    </div>
                                </div>

                                {/* Info */}
                                <div className="p-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-slate-800">{template.name}</h3>
                                            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{template.category}</span>
                                        </div>
                                        <button className="text-slate-300 hover:text-yellow-400 transition-colors">
                                            <Star size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
