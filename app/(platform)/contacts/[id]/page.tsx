"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowRight, Trash2, X, Mail, Phone, Calendar, ExternalLink, Plus,
    MessageSquare, User, Tag
} from 'lucide-react';
import Link from 'next/link';

// Mock Data matching the screenshot requirements
const MOCK_CONTACT = {
    id: 1,
    name: "Ahmed Ali",
    email: "ahmed@example.com",
    avatar: "A",
    status: "active", // مشترك
    phone: "+966551234567",
    joinDate: "2025/12/13",
    source: "funnel_abc",
    tags: [
        { label: "Customer", color: "green" },
        { label: "New Lead", color: "purple" }
    ],
    notes: "عميل مهتم بالعروض الخاصة، يفضل التواصل عبر الواتساب."
};

export default function ContactDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [contact, setContact] = useState(MOCK_CONTACT);

    const getTagColor = (color: string) => {
        switch (color) {
            case 'purple': return 'bg-purple-100 text-purple-700';
            case 'green': return 'bg-green-100 text-green-700';
            case 'yellow': return 'bg-amber-100 text-amber-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans" dir="rtl">
            {/* Header / Actions Bar */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                    >
                        <ArrowRight size={24} />
                    </button>
                    <span className="text-sm font-bold text-slate-400">تفاصيل جهة الاتصال</span>
                </div>

                <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors" title="حذف">
                        <Trash2 size={20} />
                    </button>
                    <button
                        onClick={() => router.push('/contacts')}
                        className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors" title="إغلاق"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Profile Content Centered */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center">
                <div className="w-full max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

                    {/* 1. Profile Centerpiece */}
                    <div className="flex flex-col items-center p-8 border-b border-slate-100 bg-slate-50/50">
                        <div className="w-24 h-24 rounded-full bg-purple-100 flex items-center justify-center text-3xl font-bold text-purple-600 mb-4 border-4 border-white shadow-sm">
                            {contact.avatar}
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-1">{contact.name}</h2>
                        <div className="flex items-center gap-2 text-slate-500 mb-6">
                            <Mail size={16} />
                            <span className="font-medium dir-ltr">{contact.email}</span>
                        </div>

                        {/* Action Row */}
                        <div className="flex items-center gap-4 w-full justify-center">
                            <button className="flex items-center gap-2 px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-all font-bold shadow-md shadow-purple-200 active:scale-95">
                                <Mail size={18} />
                                <span>إرسال بريد</span>
                            </button>
                            <div className="px-4 py-2.5 rounded-xl bg-green-100 text-green-700 font-bold text-sm flex items-center gap-2">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                <span>مشترك (Active)</span>
                            </div>
                        </div>
                    </div>

                    {/* 2. Info Sections */}
                    <div className="p-8 space-y-8">

                        {/* Tags Section */}
                        <section>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <Tag size={16} />
                                <span>الوسوم (Tags)</span>
                            </h3>
                            <div className="flex flex-wrap gap-3">
                                {contact.tags.map((tag, idx) => (
                                    <span key={idx} className={`px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm ${getTagColor(tag.color)}`}>
                                        {tag.label}
                                    </span>
                                ))}
                                <button className="px-3 py-1.5 rounded-lg border-2 border-dashed border-slate-200 text-slate-400 hover:border-purple-300 hover:text-purple-600 hover:bg-purple-50 transition-all text-sm font-medium flex items-center gap-1 active:scale-95">
                                    <Plus size={16} />
                                    <span>إضافة وسم</span>
                                </button>
                            </div>
                        </section>

                        <div className="h-px bg-slate-100 w-full" />

                        {/* Personal Info */}
                        <section>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <User size={16} />
                                <span>المعلومات الشخصية</span>
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between group p-2 hover:bg-slate-50 rounded-lg transition-colors -mx-2">
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                            <Phone size={16} />
                                        </div>
                                        <span className="font-medium text-slate-500">رقم الهاتف</span>
                                    </div>
                                    <span className="font-bold text-slate-800 dir-ltr font-mono">{contact.phone}</span>
                                </div>

                                <div className="flex items-center justify-between group p-2 hover:bg-slate-50 rounded-lg transition-colors -mx-2">
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                            <Calendar size={16} />
                                        </div>
                                        <span className="font-medium text-slate-500">تاريخ الانضمام</span>
                                    </div>
                                    <span className="font-bold text-slate-800 dir-ltr">{contact.joinDate}</span>
                                </div>

                                <div className="flex items-center justify-between group p-2 hover:bg-slate-50 rounded-lg transition-colors -mx-2">
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                            <ExternalLink size={16} />
                                        </div>
                                        <span className="font-medium text-slate-500">المصدر</span>
                                    </div>
                                    <Link href="#" className="font-bold text-blue-600 hover:underline flex items-center gap-1 group-hover:text-blue-700 transition-colors">
                                        <span>{contact.source}</span>
                                        <ExternalLink size={14} />
                                    </Link>
                                </div>
                            </div>
                        </section>

                        <div className="h-px bg-slate-100 w-full" />

                        {/* Notes */}
                        <section>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <MessageSquare size={16} />
                                <span>ملاحظات خاصة</span>
                            </h3>
                            <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4 text-slate-700 text-sm leading-relaxed relative group">
                                <p>{contact.notes}</p>
                                <button className="absolute top-2 left-2 text-yellow-600/50 hover:text-yellow-700 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Plus size={16} />
                                </button>
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </div>
    );
}
