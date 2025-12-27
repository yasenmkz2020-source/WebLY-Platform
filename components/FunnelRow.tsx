'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    MoreVertical, Settings, Trash2, CheckCircle, AlertCircle, Clock, Edit, Copy, Share2, Power
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Funnel } from '../funnelTypes';
import { funnelService } from '../services/funnelService';

interface FunnelRowProps {
    funnel: Funnel;
    onRefresh: () => void;
    onNavigate: (funnel: Funnel) => void;
    selected?: boolean;
    onToggleSelect?: () => void;
}

export const FunnelRow: React.FC<FunnelRowProps> = ({ funnel, onRefresh, selected, onToggleSelect }) => {
    const router = useRouter(); // Initialize Router
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleRowClick = () => {
        router.push('/funnels/' + funnel.id + '/editor');
    };

    return (
        <motion.tr
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            // Add click handler and effects as requested
            onClick={handleRowClick}
            className="group border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
        >
            <td className="py-4 ps-4 pe-6">
                <div className="flex items-center gap-4">
                    {/* Checkbox */}
                    {onToggleSelect && (
                        <div
                            onClick={(e) => { e.stopPropagation(); onToggleSelect(); }}
                            className="text-gray-400 hover:text-violet-600 z-10"
                        >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center ${selected ? 'bg-violet-600 border-violet-600' : 'border-gray-300'}`}>
                                {selected && <CheckCircle size={14} className="text-white" />}
                            </div>
                        </div>
                    )}

                    {/* Icon */}
                    <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600 font-bold group-hover:bg-violet-600 group-hover:text-white transition-all">
                        {funnel.name ? funnel.name.substring(0, 2) : 'Fu'}
                    </div>

                    {/* Name & Domain */}
                    <div>
                        <h4 className="font-bold text-gray-900 group-hover:text-violet-600 group-hover:underline text-lg text-right">
                            {funnel.name}
                        </h4>
                        <span className="text-xs text-gray-500 dir-ltr block text-right">
                            {funnel.domain}
                        </span>
                    </div>
                </div>
            </td>

            <td className="py-4 px-4 text-center">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
                    {funnel.status}
                </span>
            </td>

            <td className="hidden md:table-cell text-center text-gray-500">{funnel.stepsCount || 0}</td>
            <td className="hidden lg:table-cell text-center text-gray-500">{funnel.revenue || 0}</td>
            <td className="hidden sm:table-cell text-center text-gray-500" dir="ltr">
                {funnel.createdAt ? new Date(funnel.createdAt).toLocaleDateString() : '-'}
            </td>

            <td className="py-4 ps-6 pe-4 relative">
                <div ref={menuRef}>
                    <button
                        onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }}
                        className="p-2 text-gray-400 hover:text-violet-600"
                    >
                        <MoreVertical size={20} />
                    </button>
                    {isMenuOpen && (
                        <div className="absolute start-6 top-10 w-48 bg-white shadow-xl border border-gray-100 z-50 rounded-xl p-1 overflow-hidden" onClick={(e) => e.stopPropagation()}>
                            <button
                                onClick={handleRowClick}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 text-right"
                            >
                                <Edit size={16} className="text-violet-500" /> تعديل التصميم
                            </button>
                            {/* Potential delete action logic here similar to FunnelList's internal logic or via prop? 
                                Keeping it minimal to match the 'simple wrapper' approach unless prop logic is needed. 
                                Since FunnelList seems to have logic, we assume we might need to restore full logic if using this file.
                                However, FunnelList.tsx has an InternalFunnelRow. 
                                The user explicitly asked to "Locate the file responsible for rendering... likely src/app/funnels/page.tsx or...".
                                But they also asked to "Add click handler on the tr...".
                                I am updating FunnelRow.tsx as the definitive component.
                            */}
                            <button onClick={async () => {
                                if (confirm('Delete?')) { await funnelService.deleteFunnel(funnel.id); onRefresh(); }
                            }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 text-right">
                                <Trash2 size={16} /> حذف
                            </button>
                        </div>
                    )}
                </div>
            </td>
        </motion.tr>
    );
};