import React, { useState, useRef, useEffect } from 'react';
import {
    MoreVertical, Eye, Copy, Share2, Power, Settings, Trash2,
    CheckCircle, AlertCircle, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Funnel, FunnelStatus } from '../funnelTypes';
import { funnelService } from '../services/funnelService';

interface FunnelRowProps {
    funnel: Funnel;
    onRefresh: () => void;
    onNavigate: (funnel: Funnel) => void;
    selected?: boolean;
    onToggleSelect?: () => void;
}

export const FunnelRow: React.FC<FunnelRowProps> = ({ funnel, onRefresh, onNavigate, selected, onToggleSelect }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleAction = async (action: string) => {
        setIsMenuOpen(false);
        switch (action) {
            case 'view':
                onNavigate(funnel);
                break;
            case 'duplicate':
                await funnelService.duplicateFunnel(funnel.id);
                onRefresh();
                break;
            case 'deactivate':
                await funnelService.updateFunnelStatus(funnel.id, 'inactive');
                onRefresh();
                break;
            case 'activate':
                await funnelService.updateFunnelStatus(funnel.id, 'active');
                onRefresh();
                break;
            case 'delete':
                if (window.confirm('هل أنت متأكد من حذف هذا القمع؟ لا يمكن التراجع عن هذا الإجراء.')) {
                    await funnelService.deleteFunnel(funnel.id);
                    onRefresh();
                }
                break;
            default:
                break;
        }
    };

    const statusConfig = {
        active: { color: 'text-green-600 bg-green-50 dark:bg-green-900/10 dark:text-green-400', icon: <CheckCircle size={14} />, label: 'نشط' },
        draft: { color: 'text-gray-500 bg-gray-100 dark:bg-gray-700 dark:text-gray-300', icon: <Clock size={14} />, label: 'مسودة' },
        inactive: { color: 'text-red-500 bg-red-50 dark:bg-red-900/10 dark:text-red-400', icon: <AlertCircle size={14} />, label: 'غير نشط' }
    };

    const statusStyle = statusConfig[funnel.status];

    return (
        <motion.tr
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="group border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
            onClick={() => onNavigate(funnel)}
        >
            <td className="py-4 pl-4 pr-6">
                <div className="flex items-center gap-4">
                    {onToggleSelect && (
                        <div onClick={(e) => { e.stopPropagation(); onToggleSelect(); }} className="cursor-pointer text-gray-400 hover:text-violet-600">
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selected ? 'bg-violet-600 border-violet-600' : 'border-gray-300 bg-white'}`}>
                                {selected && <CheckCircle size={14} className="text-white" />}
                            </div>
                        </div>
                    )}
                    <div className="w-10 h-10 rounded-lg bg-violet-100 dark:bg-gray-700 flex items-center justify-center text-violet-600 font-bold">
                        {funnel.name.substring(0, 2)}
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-white group-hover:text-violet-600 transition-colors cursor-pointer" onClick={() => onNavigate(funnel)}>
                            {funnel.name}
                        </h4>
                        <a
                            href={`https://${funnel.domain}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-gray-500 hover:underline hover:text-violet-500 dir-ltr block text-right"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {funnel.domain}
                        </a>
                    </div>
                </div>
            </td>
            <td className="py-4 px-4 text-center">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${statusStyle.color}`}>
                    {statusStyle.icon}
                    {statusStyle.label}
                </span>
            </td>
            <td className="py-4 px-4 text-gray-500 text-sm hidden md:table-cell">
                {funnel.stepsCount} خطوات
            </td>
            <td className="py-4 px-4 text-gray-500 text-sm hidden lg:table-cell">
                <div className="text-gray-900 dark:text-white font-bold">{funnel.revenue.toLocaleString()} {funnel.currency}</div>
                <div className="text-xs">{funnel.conversions} طلب</div>
            </td>
            <td className="py-4 px-4 text-gray-500 text-sm hidden sm:table-cell" dir="ltr">
                {new Date(funnel.createdAt).toLocaleDateString('en-GB')}
            </td>
            <td className="py-4 pl-6 pr-4 text-left relative">
                <div ref={menuRef}>
                    <button
                        onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }}
                        className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        <MoreVertical size={20} />
                    </button>

                    <AnimatePresence>
                        {isMenuOpen && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="absolute left-6 top-12 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden"
                            >
                                <div className="p-1">
                                    <button onClick={() => handleAction('view')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg text-right">
                                        <Eye size={16} className="text-gray-400" /> معاينة
                                    </button>
                                    <button onClick={() => handleAction('duplicate')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg text-right">
                                        <Copy size={16} className="text-gray-400" /> تكرار
                                    </button>
                                    <button onClick={() => handleAction('share')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg text-right">
                                        <Share2 size={16} className="text-gray-400" /> مشاركة
                                    </button>
                                    <div className="h-px bg-gray-100 dark:bg-gray-700 my-1"></div>
                                    {funnel.status !== 'inactive' ? (
                                        <button onClick={() => handleAction('deactivate')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg text-right">
                                            <Power size={16} /> تعطيل
                                        </button>
                                    ) : (
                                        <button onClick={() => handleAction('activate')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-green-600 hover:bg-green-50 dark:hover:bg-green-900/10 rounded-lg text-right">
                                            <Power size={16} /> تفعيل
                                        </button>
                                    )}
                                    <button onClick={() => handleAction('delete')} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg text-right">
                                        <Trash2 size={16} /> حذف
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </td>
        </motion.tr>
    );
};
