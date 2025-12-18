
import React, { useState, useEffect } from 'react';
import { MarketingTag } from '../../marketingTypes';
import { marketingService } from '../../services/marketingService';
import { Plus, Tag, Trash2, Loader2, X } from 'lucide-react';

export const TagsManager: React.FC = () => {
    const [tags, setTags] = useState<MarketingTag[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    // Create Form
    const [newTagName, setNewTagName] = useState('');
    const [newTagColor, setNewTagColor] = useState('#8b5cf6');

    useEffect(() => {
        loadTags();
    }, []);

    const loadTags = async () => {
        setLoading(true);
        const data = await marketingService.getTags();
        setTags(data);
        setLoading(false);
    };

    const handleCreate = async () => {
        if (!newTagName) return;
        setIsCreating(true);
        await marketingService.createTag({ name: newTagName, color: newTagColor });
        setNewTagName('');
        setIsCreating(false);
        loadTags(); // Refresh to get updated list
    };

    const handleDelete = async (id: string) => {
        if (!confirm('هل أنت متأكد من حذف هذا الوسم؟ سيتم إزالته من جميع جهات الاتصال.')) return;
        await marketingService.deleteTag(id);
        loadTags();
    };

    const COLORS = [
        '#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4',
        '#3b82f6', '#8b5cf6', '#ec4899', '#64748b'
    ];

    if (loading && tags.length === 0) {
        return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-violet-500" /></div>;
    }

    return (
        <div className="p-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500" dir="rtl">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">إدارة الوسوم (Tags)</h2>
                    <p className="text-gray-500">استخدم الوسوم لتصنيف عملائك وتنظيمهم في مجموعات.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Create New Tag */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Plus size={18} />
                        إضافة وسم جديد
                    </h3>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-600 mb-1">اسم الوسم</label>
                            <input
                                type="text"
                                value={newTagName}
                                onChange={(e) => setNewTagName(e.target.value)}
                                placeholder="مثلاً: عملاء VIP"
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-500 transition-all text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-600 mb-2">لون التمييز</label>
                            <div className="flex flex-wrap gap-2">
                                {COLORS.map(c => (
                                    <button
                                        key={c}
                                        onClick={() => setNewTagColor(c)}
                                        className={`w-6 h-6 rounded-full transition-all hover:scale-110 ${newTagColor === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''}`}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleCreate}
                            disabled={!newTagName || isCreating}
                            className="w-full py-2 bg-violet-600 text-white rounded-lg font-bold hover:bg-violet-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isCreating ? <Loader2 size={16} className="animate-spin" /> : 'إنشاء الوسم'}
                        </button>
                    </div>
                </div>

                {/* Tags List */}
                <div className="md:col-span-2 space-y-4">
                    {tags.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                            <Tag size={32} className="mx-auto text-gray-300 mb-2" />
                            <p className="text-gray-400 font-medium">لا توجد وسوم حالياً</p>
                        </div>
                    ) : tags.map(tag => (
                        <div key={tag.id} className="group flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl hover:shadow-md transition-all hover:border-violet-100">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm" style={{ backgroundColor: tag.color }}>
                                    #
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800">{tag.name}</h4>
                                    <p className="text-xs text-gray-400 font-medium">{tag.count} جهة اتصال</p>
                                </div>
                            </div>

                            <button
                                onClick={() => handleDelete(tag.id)}
                                className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                title="حذف"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
