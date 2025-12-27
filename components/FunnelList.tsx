'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
    Search, Filter, ArrowUpDown, Loader2, Plus, Archive, Trash2, X,
    MoreVertical, CheckCircle, Edit 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Funnel } from '../funnelTypes';
import { funnelService } from '../services/funnelService';

// --- INTERNAL ROW COMPONENT (Guaranteed to load) ---
const InternalFunnelRow: React.FC<{
    funnel: Funnel;
    onRefresh: () => void;
    selected: boolean;
    onToggleSelect?: () => void;
}> = ({ funnel, onRefresh, selected, onToggleSelect }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    // The URL we want to go to
    const targetUrl = `/funnels/${funnel.id}/editor`;

    // Close menu on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Force navigation function
    const handleNavigate = () => {
        router.push(targetUrl);
    };

    return (
        <motion.tr
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="group border-b border-gray-100 hover:bg-violet-50 transition-colors"
        >
            <td className="py-4 pl-4 pr-6">
                <div className="flex items-center gap-4">
                    {/* Checkbox */}
                    {onToggleSelect && (
                        <div 
                            onClick={(e) => { e.stopPropagation(); onToggleSelect(); }} 
                            className="cursor-pointer text-gray-400 hover:text-violet-600 z-10"
                        >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center ${selected ? 'bg-violet-600 border-violet-600' : 'border-gray-300'}`}>
                                {selected && <CheckCircle size={14} className="text-white" />}
                            </div>
                        </div>
                    )}
                    
                    {/* --- CLICKABLE AREA (Wrapped in Link for Pointer Cursor) --- */}
                    <Link 
                        href={targetUrl} 
                        className="flex items-center gap-4 flex-1 group cursor-pointer"
                        title="Click to Edit Funnel"
                    >
                        {/* Icon */}
                        <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600 font-bold group-hover:bg-violet-600 group-hover:text-white transition-all">
                            {funnel.name ? funnel.name.substring(0, 2) : 'Fu'}
                        </div>
                        
                        {/* Name */}
                        <div>
                            <h4 className="font-bold text-gray-900 group-hover:text-violet-600 group-hover:underline text-lg transition-colors">
                                {funnel.name}
                            </h4>
                            <span className="text-xs text-gray-500 dir-ltr block text-right hover:no-underline">
                                {funnel.domain}
                            </span>
                        </div>
                    </Link>
                    {/* --------------------------------------------------------- */}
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
                {new Date(funnel.createdAt).toLocaleDateString()}
            </td>

            <td className="py-4 pl-6 pr-4 relative">
                <div ref={menuRef}>
                    <button onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }} className="p-2 text-gray-400 hover:text-violet-600">
                        <MoreVertical size={20} />
                    </button>
                    {isMenuOpen && (
                        <div className="absolute left-6 top-10 w-48 bg-white shadow-xl border border-gray-100 z-50 rounded-xl p-1">
                            {/* Menu Edit Button */}
                            <button onClick={handleNavigate} className="w-full flex items-center gap-2 px-3 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 text-right">
                                <Edit size={16} className="text-violet-500"/> تعديل التصميم
                            </button>
                            <button onClick={async () => {
                                if(confirm('Delete?')) { await funnelService.deleteFunnel(funnel.id); onRefresh(); }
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

// --- MAIN LIST COMPONENT ---
export const FunnelList: React.FC<{
    onCreateClick: () => void;
    onNavigate: (funnel: Funnel) => void;
    refreshTrigger?: number;
}> = ({ onCreateClick, refreshTrigger }) => {
    const [funnels, setFunnels] = useState<Funnel[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await funnelService.getFunnels();
                setFunnels(data);
            } catch (e) { console.error(e); } 
            finally { setIsLoading(false); }
        };
        load();
    }, [refreshTrigger]);

    return (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden min-h-[400px] border-2 border-red-500"> {/* RED BORDER FOR DEBUGGING */}
            {isLoading ? (
                <div className="p-20 text-center text-gray-400"><Loader2 className="animate-spin inline"/> Loading...</div>
            ) : (
                <table className="w-full">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold">
                        <tr>
                            <th className="py-4 px-6 text-right">Name</th>
                            <th className="py-4 px-4 text-center">Status</th>
                            <th className="hidden md:table-cell text-center">Steps</th>
                            <th className="hidden lg:table-cell text-center">Revenue</th>
                            <th className="hidden sm:table-cell text-center">Date</th>
                            <th className="w-16"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {funnels.map(f => (
                            <InternalFunnelRow 
                                key={f.id} 
                                funnel={f} 
                                onRefresh={() => {}} 
                                selected={false} 
                            />
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};