import React from 'react';
import { createFunnelFromTemplate } from '@/actions/template-actions';
import { LayoutTemplate, ArrowRight, Edit } from 'lucide-react';
import Link from 'next/link';

interface TemplateCardProps {
    template: {
        id: string;
        name: string;
        description: string;
        thumbnail: string;
        category?: string;
    };
    isAdmin?: boolean;
}

export const TemplateCard = ({ template, isAdmin = false }: TemplateCardProps) => {
    return (
        <div className="group relative bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:border-blue-500/50 flex flex-col h-full">
            {/* Thumbnail */}
            <div className="aspect-video w-full bg-slate-100 relative overflow-hidden">
                {template.thumbnail ? (
                    <img
                        src={template.thumbnail}
                        alt={template.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <LayoutTemplate className="w-12 h-12 opacity-50" />
                    </div>
                )}

                {/* Category Badge */}
                {template.category && (
                    <span className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-md">
                        {template.category}
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="p-5 flex flex-col flex-1">
                <h3 className="font-bold text-lg text-gray-900 mb-1">{template.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{template.description}</p>

                {/* Actions */}
                <div className="flex gap-2 mt-auto pt-4 border-t border-gray-100">
                    {/* ADMIN: Edit Master */}
                    {isAdmin && (
                        <Link
                            href={`/editor/template/${template.id}`}
                            className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition flex items-center gap-2"
                        >
                            <Edit className="w-4 h-4" />
                            <span>Edit Master</span>
                        </Link>
                    )}

                    {/* USER: Use Template */}
                    <form
                        action={async () => {
                            "use server";
                            await createFunnelFromTemplate(template.id);
                        }}
                        className="flex-1"
                    >
                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2 group/btn"
                        >
                            <span>Use Template</span>
                            <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:-translate-x-1" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
