'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
    MoreVertical, Edit, Trash2, CheckCircle, Loader2 
} from 'lucide-react';
import { motion } from 'framer-motion';
// Keeping your imports exactly as they were
import { Funnel } from '../funnelTypes';
import { funnelService } from '../services/funnelService';
import { deleteFunnel } from '@/actions/funnel-actions';
import { toast } from 'sonner';

// --- 1. THE ROW COMPONENT (With Delete Button) ---
const FunnelRowItem = ({ funnel, onRefresh }: { funnel: Funnel, onRefresh: () => void }) => {
    const router = useRouter();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu if clicked outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNavigate = () => {
        router.push(`/funnels/${funnel.id}/editor`);
    };

    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation(); // Stop clicking the row
        setIsMenuOpen(false); 

        if (confirm('⚠️ هل أنت متأكد من حذف هذا القمع؟\nسيتم حذف جميع الصفحات المرتبطة به.')) {
            try {
                await deleteFunnel(funnel.id);
                toast.success('تم حذف القمع بنجاح');
                onRefresh(); // Refresh the list immediately
            } catch (err) {
                console.error(err);
                toast.error('فشل في حذف القمع');
            }
        }
    };

    return (
        <motion.tr 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="group border-b border-gray-100 hover:bg-violet-50 transition-colors cursor-pointer"
            onClick={handleNavigate}
        >
            {/* NAME */}
            <td className="py-4 pl-4 pr-6">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600 font-bold group-hover:bg-violet-600 group-hover:text-white transition-all">
                        {funnel.name ? funnel.name.substring(0, 2).toUpperCase() : 'FU'}
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900 group-hover:text-violet-600 text-lg">
                            {funnel.name}
                        </h4>
                        <span className="text-xs text-gray-500 dir-ltr block text-right">
                            {funnel.domain || 'No domain'}
                        </span>
                    </div>
                </div>
            </td>

            {/* STATUS */}
            <td className="py-4 px-4 text-center">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
                    {funnel.status || 'مسودة'}
                </span>
            </td>

            {/* STATS */}
            <td className="hidden md:table-cell text-center text-gray-500">{funnel.stepsCount || 0}</td>
            <td className="hidden sm:table-cell text-center text-gray-500" dir="ltr">
                {funnel.createdAt ? new Date(funnel.createdAt).toLocaleDateString() : '-'}
            </td>

            {/* MENU (This is the important part!) */}
            <td className="py-4 pl-6 pr-4 relative">
                <div ref={menuRef} onClick={(e) => e.stopPropagation()}>
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)} 
                        className="p-2 text-gray-400 hover:text-violet-600 rounded-full hover:bg-gray-100"
                    >
                        <MoreVertical size={20} />
                    </button>
                    
                    {isMenuOpen && (
                        <div className="absolute left-6 top-10 w-48 bg-white shadow-xl border border-gray-100 z-50 rounded-xl p-1 overflow-hidden">
                            <button 
                                onClick={handleNavigate} 
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 text-right"
                            >
                                <Edit size={16} className="text-violet-500" /> تعديل التصميم
                            </button>
                            
                            <div className="h-px bg-gray-100 my-1"></div>

                            {/* DELETE BUTTON */}
                            <button 
                                onClick={handleDelete} 
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 text-right"
                            >
                                <Trash2 size={16} /> حذف القمع
                            </button>
                        </div>
                    )}
                </div>
            </td>
        </motion.tr>
    );
};

// --- 2. THE LIST COMPONENT ---
export const FunnelList: React.FC<{ onCreateClick: () => void, refreshTrigger?: number }> = ({ onCreateClick, refreshTrigger }) => {
    const [funnels, setFunnels] = useState<Funnel[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const data = await funnelService.getFunnels();
            setFunnels(data);
        } catch (e) { console.error(e); } 
        finally { setIsLoading(false); }
    };

    useEffect(() => { loadData(); }, [refreshTrigger]);

    return (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden min-h-[400px] border border-gray-100">
            {isLoading ? (
                <div className="p-20 text-center text-gray-400">
                    <Loader2 className="animate-spin inline w-8 h-8 text-violet-500" /> 
                    <div className="mt-2">جاري التحميل...</div>
                </div>
            ) : funnels.length === 0 ? (
                <div className="p-20 text-center text-gray-500">
                    <p>لا توجد أقماع</p>
                    <button onClick={onCreateClick} className="text-violet-600 font-bold hover:underline">
                        + إنشاء قمع جديد
                    </button>
                </div>
            ) : (
                <table className="w-full">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold">
                        <tr>
                            <th className="py-4 px-6 text-right">اسم القمع</th>
                            <th className="py-4 px-4 text-center">الحالة</th>
                            <th className="hidden md:table-cell text-center">الخطوات</th>
                            <th className="hidden sm:table-cell text-center">التاريخ</th>
                            <th className="w-16"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {funnels.map(f => (
                            <FunnelRowItem key={f.id} funnel={f} onRefresh={loadData} />
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};