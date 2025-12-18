import React from 'react';
import { UpsellFunnel, MOCK_UPSELL_FUNNELS } from '../../upsellTypes';
import { Search, Plus, GitMerge, MoreVertical, Edit, Trash2 } from 'lucide-react';

interface UpsellListProps {
    onCreate: () => void;
    onEdit: (funnel: UpsellFunnel) => void;
}

export const UpsellList: React.FC<UpsellListProps> = ({ onCreate, onEdit }) => {
    // In real app, fetch from API
    const funnels = MOCK_UPSELL_FUNNELS;

    return (
        <div className="animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">قمع الترقيات (Upsells)</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">صمم مسارات ما بعد الشراء لزيادة قيمة العميل.</p>
                </div>
                <button
                    onClick={onCreate}
                    className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-violet-200 dark:shadow-none transition-all hover:-translate-y-0.5 whitespace-nowrap"
                >
                    <Plus size={20} />
                    <span>قمع ترقية جديد</span>
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden min-h-[400px]">
                <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                        <tr>
                            <th className="py-4 px-6 text-right">اسم القمع</th>
                            <th className="py-4 px-4 text-center">الحالة</th>
                            <th className="py-4 px-4 text-right">صفحة الدفع المرتبطة</th>
                            <th className="py-4 px-4 text-right hidden sm:table-cell">تاريخ الإنشاء</th>
                            <th className="py-4 px-4 text-right w-16"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {funnels.map(funnel => (
                            <tr key={funnel.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group">
                                <td className="py-4 px-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-violet-100 dark:bg-violet-900/20 text-violet-600 flex items-center justify-center">
                                            <GitMerge size={20} />
                                        </div>
                                        <div className="font-bold text-gray-900 dark:text-white">{funnel.name}</div>
                                    </div>
                                </td>
                                <td className="py-4 px-4 text-center">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${funnel.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                        {funnel.isActive ? 'نشط' : 'مسودة'}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-sm text-gray-500">
                                    {funnel.checkoutPageId ? 'صفحة الدفع الرئيسية' : 'غير مرتبط'}
                                </td>
                                <td className="py-4 px-4 text-sm text-gray-500 hidden sm:table-cell" dir="ltr">
                                    {new Date(funnel.createdAt).toLocaleDateString()}
                                </td>
                                <td className="py-4 px-4 text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => onEdit(funnel)}
                                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 hover:text-violet-600"
                                            title="تعديل القمع"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-gray-500 hover:text-red-500">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {funnels.length === 0 && (
                    <div className="p-10 text-center text-gray-500">
                        لا توجد أقماع ترقية حتى الآن.
                    </div>
                )}
            </div>
        </div>
    );
};
