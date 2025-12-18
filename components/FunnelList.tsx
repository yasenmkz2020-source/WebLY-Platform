import React, { useState, useEffect } from 'react';
import { Search, Filter, ArrowUpDown, Loader2, Plus, Sparkles, Archive, Trash2, X, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Funnel } from '../funnelTypes';
import { funnelService } from '../services/funnelService';
import { FunnelRow } from './FunnelRow';

interface FunnelListProps {
    onCreateClick: () => void;
    onNavigate: (funnel: Funnel) => void;
    refreshTrigger?: number; // Prop to force refresh from parent
}

export const FunnelList: React.FC<FunnelListProps> = ({ onCreateClick, onNavigate, refreshTrigger }) => {
    const [funnels, setFunnels] = useState<Funnel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'inactive'>('all');
    const [sortBy, setSortBy] = useState<'name' | 'date'>('date');

    // Bulk Actions
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [showArchived, setShowArchived] = useState(false);

    useEffect(() => {
        loadFunnels();
    }, [refreshTrigger]);

    const loadFunnels = async () => {
        setIsLoading(true);
        try {
            const data = await funnelService.getFunnels();
            setFunnels(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredFunnels = funnels
        .filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .filter(f => statusFilter === 'all' || f.status === statusFilter)
        .filter(f => showArchived ? f.isArchived : !f.isArchived)
        .sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

    return (
        <div>
            {/* Header / Actions Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

                {/* Search */}
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="ابحث عن قمع..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-4 pr-10 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                    />
                </div>

                {/* Filters */}
                <div className="flex gap-2 text-sm overflow-x-auto md:overflow-visible pb-1 md:pb-0 hide-scrollbar pt-2.5 relative">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                        className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
                    >
                        <option value="all">كل الحالات</option>
                        <option value="active">نشط</option>
                        <option value="draft">مسودة</option>
                        <option value="inactive">غير نشط</option>
                    </select>

                    <button
                        onClick={() => setSortBy(sortBy === 'date' ? 'name' : 'date')}
                        className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 whitespace-nowrap"
                    >
                        <ArrowUpDown size={16} />
                        {sortBy === 'date' ? 'الأحدث' : 'الاسم'}
                    </button>

                    <button
                        onClick={onCreateClick}
                        data-tour-target="create-funnel-btn"
                        className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-violet-200 dark:shadow-none transition-all hover:-translate-y-0.5 whitespace-nowrap ml-auto md:ml-0"
                    >
                        <Plus size={20} />
                        <span className="hidden sm:inline">إنشاء قمع</span>
                    </button>
                </div>
            </div>

            {/* Bulk Action Sticky Bar */}
            <AnimatePresence>
                {selectedIds.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="sticky top-4 z-20 bg-gray-900 text-white p-4 rounded-xl shadow-2xl flex items-center justify-between mb-6"
                    >
                        <div className="flex items-center gap-4 font-bold">
                            <span className="bg-white/20 px-3 py-1 rounded-lg text-sm">{selectedIds.length} محدد</span>
                            <button onClick={() => setSelectedIds([])} className="text-gray-400 hover:text-white flex items-center gap-1 text-sm">
                                <X size={16} /> إلغاء
                            </button>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={async () => {
                                    if (window.confirm(`هل أنت متأكد من ${showArchived ? 'استعادة' : 'أرشفة'} ${selectedIds.length} عنصر؟`)) {
                                        setIsLoading(true);
                                        // Mock update loop - in real app, use bulk API
                                        for (const id of selectedIds) {
                                            // We need to bypass the mock service limitation or add a method. 
                                            // Ideally funnelService should have bulkArchive. For now, simulate:
                                            // We can't actually change the file data easily here without a real backend update for extra props.
                                            // Assuming we use local state manipulation for the demo or a loop update if service supports updates.
                                            // Since updateFunnel isn't fully shown, we will implement client-side simulation + service refresh.
                                            await funnelService.updateFunnel(id, { isArchived: !showArchived } as any);
                                        }
                                        await loadFunnels();
                                        setSelectedIds([]);
                                        setIsLoading(false);
                                    }
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                            >
                                <Archive size={18} />
                                {showArchived ? 'استعادة' : 'أرشفة'}
                            </button>
                            <button
                                onClick={async () => {
                                    if (window.confirm(`هل أنت متأكد من حذف ${selectedIds.length} عنصر نهائياً؟`)) {
                                        setIsLoading(true);
                                        for (const id of selectedIds) await funnelService.deleteFunnel(id);
                                        await loadFunnels();
                                        setSelectedIds([]);
                                        setIsLoading(false);
                                    }
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-red-500/80 hover:bg-red-600 rounded-lg transition-colors"
                            >
                                <Trash2 size={18} />
                                حذف
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Archive Toggle Tab */}
            <div className="flex gap-6 border-b border-gray-200 dark:border-gray-700 mb-6">
                <button
                    onClick={() => { setShowArchived(false); setSelectedIds([]); }}
                    className={`pb-3 text-sm font-bold border-b-2 transition-colors ${!showArchived ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                >
                    الكل ({funnels.filter(f => !f.isArchived).length})
                </button>
                <button
                    onClick={() => { setShowArchived(true); setSelectedIds([]); }}
                    className={`pb-3 text-sm font-bold border-b-2 transition-colors ${showArchived ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                >
                    الأرشيف <Archive size={14} className="inline mr-1" />
                </button>
            </div>

            {/* List */}
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden min-h-[400px]">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center p-20 text-gray-400">
                        <Loader2 className="animate-spin mb-4" size={32} />
                        <p>جاري تحميل الأقماع...</p>
                    </div>
                ) : filteredFunnels.length > 0 ? (
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                            <tr>
                                <th className="py-4 px-6 text-right">اسم القمع</th>
                                <th className="py-4 px-4 text-center w-24">الحالة</th>
                                <th className="py-4 px-4 text-right hidden md:table-cell">الخطوات</th>
                                <th className="py-4 px-4 text-right hidden lg:table-cell">الأداء</th>
                                <th className="py-4 px-4 text-right hidden sm:table-cell">تاريخ الإنشاء</th>
                                <th className="py-4 px-4 text-right w-16"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {filteredFunnels.map(funnel => (
                                <FunnelRow
                                    key={funnel.id}
                                    funnel={funnel}
                                    onRefresh={loadFunnels}
                                    onNavigate={(funnel) => onNavigate(funnel)}
                                    selected={selectedIds.includes(funnel.id)}
                                    onToggleSelect={() => {
                                        if (selectedIds.includes(funnel.id)) {
                                            setSelectedIds(selectedIds.filter(id => id !== funnel.id));
                                        } else {
                                            setSelectedIds([...selectedIds, funnel.id]);
                                        }
                                    }}
                                />
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-400 mb-4">
                            <Filter size={24} />
                        </div>
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">لا توجد نتائج</h3>
                        <p className="text-gray-500">
                            {searchTerm ? 'لم يتم العثور على أقماع تطابق بحثك.' : 'ابدأ بإنشاء أول قمع لك.'}
                        </p>
                        {!searchTerm && (
                            <button onClick={onCreateClick} className="mt-4 text-violet-600 font-bold hover:underline">
                                إنشاء قمع جديد
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
