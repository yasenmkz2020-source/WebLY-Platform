
import React, { useState, useEffect } from 'react';
import { MarketingContact, MarketingTag, ContactActivity } from '../../marketingTypes';
import { marketingService } from '../../services/marketingService';
import {
    X, Phone, Mail, Calendar, ExternalLink, Clock, Tag,
    ArrowRight, MessageSquare, ShieldCheck, Ban, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ContactDetailProps {
    contactId: string;
    onClose: () => void;
    onUpdate: () => void; // Trigger refresh in parent
}

export const ContactDetail: React.FC<ContactDetailProps> = ({ contactId, onClose, onUpdate }) => {
    const [contact, setContact] = useState<MarketingContact | null>(null);
    const [activities, setActivities] = useState<ContactActivity[]>([]);
    const [allTags, setAllTags] = useState<MarketingTag[]>([]);
    const [loading, setLoading] = useState(true);

    // Notes state (mock for now as not in main model yet, but requested in UI)
    const [notes, setNotes] = useState('');

    useEffect(() => {
        loadData();
    }, [contactId]);

    const loadData = async () => {
        setLoading(true);
        const [c, a, t] = await Promise.all([
            marketingService.getContact(contactId),
            marketingService.getActivities(contactId),
            marketingService.getTags()
        ]);

        if (c) setContact(c);
        setActivities(a);
        setAllTags(t);
        setLoading(false);
    };

    const handleAddTag = async (tagId: string) => {
        if (!contact) return;
        if (contact.tags.includes(tagId)) return;

        const newTags = [...contact.tags, tagId];
        await marketingService.updateContact(contact.id, { tags: newTags });
        await marketingService.logActivity({
            contactId: contact.id,
            type: 'ADD_TAG',
            details: { tagId }
        });

        setContact({ ...contact, tags: newTags });
        onUpdate();
    };

    const handleRemoveTag = async (tagId: string) => {
        if (!contact) return;
        const newTags = contact.tags.filter(t => t !== tagId);

        await marketingService.updateContact(contact.id, { tags: newTags });
        await marketingService.logActivity({
            contactId: contact.id,
            type: 'REMOVE_TAG',
            details: { tagId }
        });

        setContact({ ...contact, tags: newTags });
        onUpdate();
    };

    if (!contact && !loading) return null;

    return (
        <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[60] flex flex-col border-l border-gray-100"
            dir="rtl"
        >
            {/* Header */}
            <div className="h-16 border-b border-gray-100 flex items-center justify-between px-6 bg-gray-50/50">
                <button onClick={onClose} className="p-2 -mr-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
                    <ArrowRight size={20} className="rotate-180" />
                </button>
                <div className="flex items-center gap-2">
                    <button className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors" title="حذف جهة الاتصال">
                        <Trash2 size={18} />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
                        <X size={20} onClick={onClose} />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
                </div>
            ) : contact && (
                <div className="flex-1 overflow-y-auto">
                    {/* Profile Header */}
                    <div className="px-6 py-8 text-center border-b border-gray-100">
                        <div className="w-24 h-24 mx-auto bg-violet-100 text-violet-600 rounded-full flex items-center justify-center text-3xl font-bold mb-4 border-4 border-white shadow-lg">
                            {contact.firstName?.charAt(0) || contact.email.charAt(0).toUpperCase()}
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-1">
                            {contact.firstName} {contact.lastName}
                        </h2>
                        <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mb-4">
                            <Mail size={14} />
                            <span>{contact.email}</span>
                        </div>

                        <div className="flex justify-center gap-3">
                            <button className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-bold shadow-md shadow-violet-200 hover:bg-violet-700 transition-colors flex items-center gap-2">
                                <MessageSquare size={16} />
                                إرسال بريد
                            </button>
                            <div className="px-3 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-bold border border-green-100 flex items-center gap-2">
                                <ShieldCheck size={16} />
                                مشترك
                            </div>
                        </div>
                    </div>

                    {/* Section: Tags */}
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="text-sm font-bold text-gray-400 uppercase mb-3 flex items-center gap-2">
                            <Tag size={14} />
                            الوسوم (Tags)
                        </h3>
                        <div className="flex flex-wrap gap-2 mb-3">
                            {contact.tags.map(tagId => {
                                const tagInfo = allTags.find(t => t.id === tagId);
                                if (!tagInfo) return null;
                                return (
                                    <span
                                        key={tagId}
                                        className="px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1 group cursor-default"
                                        style={{ backgroundColor: `${tagInfo.color}20`, color: tagInfo.color }}
                                    >
                                        {tagInfo.name}
                                        <button onClick={() => handleRemoveTag(tagId)} className="hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <X size={12} />
                                        </button>
                                    </span>
                                );
                            })}

                            {/* Add Tag Dropdown could go here, for now simple list */}
                            <select
                                className="px-2 py-1 rounded-md bg-gray-50 text-xs border border-gray-200 outline-none focus:border-violet-500"
                                onChange={(e) => {
                                    if (e.target.value) handleAddTag(e.target.value);
                                    e.target.value = '';
                                }}
                            >
                                <option value="">+ إضافة وسم</option>
                                {allTags.filter(t => !contact.tags.includes(t.id)).map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Section: Info */}
                    <div className="p-6 border-b border-gray-100 space-y-4">
                        <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">المعلومات الشخصية</h3>

                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-gray-50 flex items-center justify-center text-gray-400">
                                <Phone size={16} />
                            </div>
                            <div>
                                <div className="text-xs text-gray-400">رقم الهاتف</div>
                                <div className="text-sm font-medium text-gray-800" dir="ltr">{contact.phone || '-'}</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-gray-50 flex items-center justify-center text-gray-400">
                                <Calendar size={16} />
                            </div>
                            <div>
                                <div className="text-xs text-gray-400">تاريخ الانضمام</div>
                                <div className="text-sm font-medium text-gray-800">
                                    {new Date(contact.createdAt).toLocaleDateString('ar-EG')}
                                </div>
                            </div>
                        </div>

                        {contact.sourceFunnelId && (
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded bg-gray-50 flex items-center justify-center text-gray-400">
                                    <ExternalLink size={16} />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-400">المصدر</div>
                                    <div className="text-sm font-medium text-violet-600">
                                        قمع {contact.sourceFunnelId}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Section: Notes */}
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="text-sm font-bold text-gray-400 uppercase mb-3">ملاحظات خاصة</h3>
                        <textarea
                            className="w-full h-24 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-gray-700 placeholder-gray-400 outline-none focus:ring-2 focus:ring-yellow-400/50 resize-none"
                            placeholder="اكتب ملاحظاتك عن هذا العميل هنا..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>

                    {/* Section: Activity Timeline */}
                    <div className="p-6">
                        <h3 className="text-sm font-bold text-gray-400 uppercase mb-4 flex items-center gap-2">
                            <Clock size={14} />
                            سجل النشاطات
                        </h3>

                        <div className="relative border-r border-gray-200 mr-2 space-y-6">
                            {activities.map((act, idx) => (
                                <div key={act.id} className="relative pr-6">
                                    <div className={`absolute -right-[5px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm
                                        ${act.type === 'PURCHASE' ? 'bg-green-500' :
                                            act.type === 'SUBMIT_FORM' ? 'bg-blue-500' : 'bg-gray-400'}
                                    `}></div>

                                    <div className="text-xs text-gray-400 mb-1">
                                        {new Date(act.timestamp).toLocaleDateString('ar-EG')} - {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>

                                    <div className="text-sm font-bold text-gray-800 mb-1">
                                        {act.type === 'PURCHASE' && 'قام بشراء منتج'}
                                        {act.type === 'SUBMIT_FORM' && 'سجل في نموذج'}
                                        {act.type === 'VIEW_PAGE' && 'زار صفحة'}
                                        {act.type === 'ADD_TAG' && 'تم إضافة وسم'}
                                        {act.type === 'REMOVE_TAG' && 'تم إزالة وسم'}
                                    </div>

                                    {/* Optional details */}
                                    {act.type === 'PURCHASE' && act.details && (
                                        <div className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded inline-block">
                                            {act.details.amount} {act.details.currency}
                                        </div>
                                    )}
                                </div>
                            ))}

                            <div className="relative pr-6">
                                <div className="absolute -right-[5px] top-1 w-2.5 h-2.5 rounded-full bg-violet-200 border-2 border-white"></div>
                                <div className="text-xs text-gray-400 mb-1">
                                    {new Date(contact.createdAt).toLocaleDateString('ar-EG')}
                                </div>
                                <div className="text-sm text-gray-500">تم إنشاء جهة الاتصال</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
    );
};
