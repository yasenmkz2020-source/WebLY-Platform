"use client";
import React from 'react';
import { Search, Plus, Upload, Download, Filter } from 'lucide-react';
import Link from 'next/link';

const contacts = [
    { id: 1, name: "Ahmed Ali", email: "ahmed@example.com", avatar: "A", tags: [{ label: "New Lead", color: "purple" }], status: "active", date: "2025/12/13" },
    { id: 2, name: "Mohammed Salem", email: "mohammed@mail.com", avatar: "M", tags: [], status: "canceled", date: "2025/12/10" },
    { id: 3, name: "Sara", email: "sara@test.com", avatar: "S", tags: [{ label: "VIP", color: "yellow" }, { label: "Customer", color: "green" }], status: "active", date: "2025/12/05" }
];

export default function ContactsPage() {
    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-slate-800">جهات الاتصال</h1>
                <div className="flex gap-3">
                    <button className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 flex items-center gap-2 hover:bg-slate-50 transition-colors">
                        <Download size={16} /> تصدير
                    </button>
                    <button className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 flex items-center gap-2 hover:bg-slate-50 transition-colors">
                        <Upload size={16} /> استيراد CSV
                    </button>
                    <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-sm transition-colors">
                        <Plus size={18} />
                        <span>إضافة جهة اتصال</span>
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex gap-4 items-center mb-6">
                <div className="w-48 relative">
                    <select className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pr-4 pl-10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-100">
                        <option>كل الوسوم</option>
                        <option>New Lead</option>
                        <option>Customer</option>
                    </select>
                    <Filter className="absolute left-3 top-2.5 text-slate-400" size={16} />
                </div>
                <div className="flex-1 relative">
                    <input type="text" placeholder="بحث بالاسم، البريد، أو الهاتف..." className="w-full pl-4 pr-10 py-2 bg-slate-50 rounded-lg border-none text-sm text-right focus:ring-2 focus:ring-purple-100" />
                    <Search className="absolute right-3 top-2.5 text-slate-400" size={18} />
                </div>
            </div>

            {/* Contacts Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-right">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold">
                        <tr>
                            <th className="p-4 w-10"><input type="checkbox" className="rounded border-slate-300" /></th>
                            <th className="p-4 text-right">الاسم / البريد</th>
                            <th className="p-4 text-center">الوسوم</th>
                            <th className="p-4 text-center">الحالة</th>
                            <th className="p-4 text-center">تاريخ الانضمام</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {contacts.map(contact => (
                            <tr key={contact.id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                                <td className="p-4"><input type="checkbox" className="rounded border-slate-300" /></td>
                                <td className="p-4">
                                    <Link href={`/contacts/${contact.id}`} className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-sm">
                                            {contact.avatar}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 text-sm">{contact.name}</p>
                                            <p className="text-xs text-slate-400">{contact.email}</p>
                                        </div>
                                    </Link>
                                </td>
                                <td className="p-4 text-center">
                                    <div className="flex gap-1 justify-center">
                                        {contact.tags.length > 0 ? contact.tags.map((tag, i) => (
                                            <span key={i} className={`px-2 py-0.5 rounded text-[10px] font-bold border ${tag.color === 'purple' ? 'bg-purple-50 text-purple-600 border-purple-100' : (tag.color === 'green' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-yellow-50 text-yellow-600 border-yellow-100')}`}>
                                                {tag.label}
                                            </span>
                                        )) : <span className="text-xs text-slate-300 italic">لا توجد وسوم</span>}
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    {contact.status === 'active'
                                        ? <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-bold border border-green-100">مشترك</span>
                                        : <span className="px-3 py-1 bg-red-50 text-red-500 rounded-full text-xs font-bold border border-red-100">ملغي</span>
                                    }
                                </td>
                                <td className="p-4 text-center text-sm text-slate-500">{contact.date}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
