"use client";
import React from 'react';
import { Search, Download, Star } from 'lucide-react';

const templates = [
    { id: 1, title: "قمع عقاري احترافي", category: "Funnels", price: "Free", rating: 4.8, downloads: 120 },
    { id: 2, title: "سلسلة بريد ترحيبي", category: "Emails", price: "Free", rating: 4.5, downloads: 85 },
    { id: 3, title: "صفحة هبوط منتج رقمي", category: "Funnels", price: "25 LYD", rating: 5.0, downloads: 40 },
];

export default function MarketPage() {
    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 mb-1">السوق (Marketplace)</h1>
                    <p className="text-slate-500 text-sm">تصفح القوالب والإضافات الجاهزة</p>
                </div>
                <div className="relative w-72">
                    <input type="text" placeholder="بحث في السوق..." className="w-full pl-4 pr-10 py-2 bg-white rounded-lg border border-slate-200 text-sm text-right focus:ring-2 focus:ring-purple-100" />
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {templates.map(item => (
                    <div key={item.id} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all group">
                        <div className="h-40 bg-slate-100 flex items-center justify-center text-slate-300">
                            {/* Placeholder for Template Preview */}
                            <span className="text-4xl font-bold opacity-20">PREVIEW</span>
                        </div>
                        <div className="p-5">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">{item.category}</span>
                                <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold">
                                    <Star size={12} fill="currentColor" /> {item.rating}
                                </div>
                            </div>
                            <h3 className="font-bold text-slate-800 mb-1">{item.title}</h3>
                            <p className="text-slate-400 text-xs mb-4">{item.downloads} تحميل</p>

                            <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                                <span className="font-bold text-slate-800">{item.price}</span>
                                <button className="text-purple-600 hover:bg-purple-50 p-2 rounded-lg transition-colors">
                                    <Download size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
