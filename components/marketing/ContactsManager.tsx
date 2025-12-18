
import React, { useState, useEffect } from 'react';
import { MarketingContact, MarketingTag } from '../../marketingTypes';
import { marketingService } from '../../services/marketingService';
import {
    Search, Filter, Download, Upload, Plus, MoreVertical,
    Trash2, Mail, CheckSquare, Square, Loader2, ChevronLeft, ChevronRight
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { ContactDetail } from './ContactDetail';

export const ContactsManager: React.FC = () => {
    const [contacts, setContacts] = useState<MarketingContact[]>([]);
    const [tags, setTags] = useState<MarketingTag[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTagFilter, setSelectedTagFilter] = useState<string>('');

    // Selection
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    // Detail View
    const [viewContactId, setViewContactId] = useState<string | null>(null);

    useEffect(() => {
        loadData();
    }, [selectedTagFilter, searchTerm]);

    const loadData = async () => {
        setLoading(true);
        const [c, t] = await Promise.all([
            marketingService.getContacts({
                tagId: selectedTagFilter || undefined,
                search: searchTerm || undefined
            }),
            marketingService.getTags()
        ]);
        setContacts(c);
        setTags(t);
        setLoading(false);
    };

    const handleSelectAll = () => {
        if (selectedIds.length === contacts.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(contacts.map(c => c.id));
        }
    };

    const handleSelectOne = (id: string) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(prev => prev.filter(x => x !== id));
        } else {
            setSelectedIds(prev => [...prev, id]);
        }
    };

    const handleDeleteSelected = async () => {
        if (!confirm(`هل أنت متأكد من حذف ${selectedIds.length} جهات اتصال؟`)) return;
        setLoading(true);
        for (const id of selectedIds) {
            await marketingService.deleteContact(id);
        }
        setSelectedIds([]);
        loadData();
    };

    // Helper to get tag details
    const getTag = (id: string) => tags.find(t => t.id === id);

    return (
        <div className="flex-1 flex flex-col h-full bg-[#f8f9fc]" dir="rtl">
            {/* Top Toolbar */}
            <div className="bg-white border-b border-gray-200 px-8 py-5 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-4 flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 ml-6">جهات الاتصال</h2>

                    {/* Search */}
                    <div className="relative group w-96">
                        <Search className="absolute right-3 top-2.5 text-gray-400 group-focus-within:text-violet-500 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="بحث بالاسم، البريد، أو الهاتف..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full h-10 pr-10 pl-4 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 focus:bg-white outline-none transition-all"
                        />
                    </div>

                    {/* Filter Tags */}
                    <div className="relative">
                        <select
                            value={selectedTagFilter}
                            onChange={(e) => setSelectedTagFilter(e.target.value)}
                            className="h-10 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 outline-none focus:border-violet-500 cursor-pointer hover:bg-gray-50"
                        >
                            <option value="">كل الوسوم</option>
                            {tags.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {selectedIds.length > 0 && (
                        <button
                            onClick={handleDeleteSelected}
                            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg font-bold hover:bg-red-100 transition-colors text-sm animate-in fade-in"
                        >
                            <Trash2 size={16} />
                            حذف ({selectedIds.length})
                        </button>
                    )}

                    <button
                        onClick={() => {
                            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(contacts));
                            const downloadAnchorNode = document.createElement('a');
                            downloadAnchorNode.setAttribute("href", dataStr);
                            downloadAnchorNode.setAttribute("download", "contacts.json");
                            document.body.appendChild(downloadAnchorNode);
                            downloadAnchorNode.click();
                            downloadAnchorNode.remove();
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg font-bold hover:bg-gray-50 transition-colors text-sm"
                    >
                        <Download size={16} />
                        تصدير
                    </button>

                    <button
                        onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = '.csv';
                            input.onchange = (e) => {
                                setLoading(true);
                                setTimeout(() => {
                                    alert('تم استيراد جهات الاتصال بنجاح! (محاكاة)');
                                    loadData();
                                }, 1500);
                            };
                            input.click();
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg font-bold hover:bg-gray-50 transition-colors text-sm"
                    >
                        <Upload size={16} />
                        استيراد CSV
                    </button>

                    <button
                        onClick={async () => {
                            const email = prompt("أدخل البريد الإلكتروني لجهة الاتصال الجديدة:");
                            if (email) {
                                setLoading(true);
                                const newContact = await marketingService.addContact({
                                    email,
                                    firstName: 'New',
                                    lastName: 'Contact',
                                    tags: []
                                });
                                await loadData();
                                setViewContactId(newContact.id); // Open detailed view
                            }
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg font-bold hover:bg-violet-700 transition-colors shadow-sm shadow-violet-200 text-sm"
                    >
                        <Plus size={18} />
                        إضافة جهة اتصال
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-auto p-8">
                {loading ? (
                    <div className="flex justify-center pt-20">
                        <Loader2 className="animate-spin text-violet-600" size={32} />
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <table className="w-full text-right">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 w-12 text-center">
                                        <button onClick={handleSelectAll} className="text-gray-400 hover:text-violet-600">
                                            {selectedIds.length === contacts.length && contacts.length > 0 ? <CheckSquare size={20} className="text-violet-600" /> : <Square size={20} />}
                                        </button>
                                    </th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">الاسم / البريد</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">الوسوم</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">الحالة</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">تاريخ الانضمام</th>
                                    <th className="px-6 py-4 w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {contacts.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                                            لا توجد جهات اتصال تطابق بحثك.
                                        </td>
                                    </tr>
                                ) : contacts.map(contact => (
                                    <tr
                                        key={contact.id}
                                        onClick={() => setViewContactId(contact.id)}
                                        className="hover:bg-violet-50/50 transition-colors cursor-pointer group"
                                    >
                                        <td className="px-6 py-4 text-center" onClick={(e) => { e.stopPropagation(); handleSelectOne(contact.id); }}>
                                            <button className={`${selectedIds.includes(contact.id) ? 'text-violet-600' : 'text-gray-300 hover:text-gray-500'}`}>
                                                {selectedIds.includes(contact.id) ? <CheckSquare size={20} /> : <Square size={20} />}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-600 font-bold border border-white shadow-sm">
                                                    {contact.firstName ? contact.firstName.charAt(0) : '@'}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900 text-sm">
                                                        {contact.firstName ? `${contact.firstName} ${contact.lastName || ''}` : 'بدون اسم'}
                                                    </div>
                                                    <div className="text-xs text-gray-500 font-medium" dir="ltr">{contact.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                                                {contact.tags.length > 0 ? contact.tags.slice(0, 3).map(tid => {
                                                    const t = getTag(tid);
                                                    return t ? (
                                                        <span key={tid} className="px-2 py-0.5 rounded text-[10px] font-bold border"
                                                            style={{ backgroundColor: `${t.color}10`, color: t.color, borderColor: `${t.color}30` }}>
                                                            {t.name}
                                                        </span>
                                                    ) : null;
                                                }) : <span className="text-gray-300 text-xs italic">لا توجد وسوم</span>}
                                                {contact.tags.length > 3 && (
                                                    <span className="px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 text-[10px] font-bold">+{contact.tags.length - 3}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {contact.status === 'SUBSCRIBED' ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold border border-green-100">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                    مشترك
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold border border-red-100">
                                                    ملغي
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                                            {new Date(contact.createdAt).toLocaleDateString('ar-EG')}
                                        </td>
                                        <td className="px-6 py-4 text-left">
                                            <button className="text-gray-400 hover:text-violet-600 p-2 rounded-full hover:bg-violet-50 transition-colors opacity-0 group-hover:opacity-100">
                                                <ChevronLeft size={20} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Pagination (Visual Only) */}
                        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <div className="text-xs text-gray-500 font-medium">
                                عرض 1 إلى {contacts.length} من {contacts.length} نتيجة
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="p-1 rounded hover:bg-gray-200 text-gray-400 disabled:opacity-50" disabled><ChevronRight size={18} /></button>
                                <button className="p-1 rounded hover:bg-gray-200 text-gray-600 disabled:opacity-50" disabled><ChevronLeft size={18} /></button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Slide Over Detail */}
            <AnimatePresence>
                {viewContactId && (
                    <>
                        <div className="fixed inset-0 bg-black/20 z-50 backdrop-blur-sm" onClick={() => setViewContactId(null)} />
                        <ContactDetail
                            contactId={viewContactId}
                            onClose={() => setViewContactId(null)}
                            onUpdate={loadData}
                        />
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
