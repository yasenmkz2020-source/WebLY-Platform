"use client";
import React, { useState } from 'react';
import { Search, Plus, MoreVertical, Settings } from 'lucide-react';
import Link from 'next/link';
import { CreateFunnelModal } from '@/components/CreateFunnelModal';
import { funnelService } from '@/services/funnelService';
import { useRouter } from 'next/navigation';

import { AnimatePresence } from 'framer-motion';
import { StatsOverlay } from '@/components/funnels/StatsOverlay';

export default function FunnelsPage() {
    const [funnels, setFunnels] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [hoveredFunnelId, setHoveredFunnelId] = useState<string | null>(null);
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
    const router = useRouter();

    React.useEffect(() => {
        const loadFunnels = async () => {
            try {
                const data = await funnelService.getFunnels();
                console.log("Loaded Funnels:", data);
                // Enrich with Mock Stats if needed
                const enriched = data.map(f => ({
                    ...f,
                    stats: {
                        views: Math.floor(Math.random() * 5000),
                        leads: Math.floor(Math.random() * 500),
                        conversion: (Math.random() * 20).toFixed(1),
                        history: Array.from({ length: 7 }).map(() => ({ value: Math.floor(Math.random() * 100) }))
                    }
                }));
                setFunnels(enriched);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        loadFunnels();
    }, []);

    const handleCreateFunnel = async (funnelData: any) => {
        setIsCreateModalOpen(false);
        try {
            const newFunnel = await funnelService.createFunnel({
                name: funnelData.name,
                domain: 'yaseen.webly.ly', // Should be dynamic in real app
                goal: 'sell',
                currency: 'LYD',
                initialPages: funnelData.pages
            });
            router.push(`/funnels/${newFunnel.id}/editor`);
        } catch (error) {
            console.error("Failed to create funnel", error);
        }
    };


    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-slate-800">جميع الأقماع</h1>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-sm transition-all"
                >
                    <Plus size={18} />
                    <span>إنشاء قمع</span>
                </button>
            </div>

            {/* Filters & Search */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-wrap gap-4 items-center justify-between mb-6">
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-brand-50 text-brand-700 rounded-lg text-sm font-bold border border-brand-100 hover:bg-brand-100 transition-colors">الأحدث</button>
                    <button className="px-4 py-2 bg-white text-slate-600 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-50 transition-colors">كل الحالات</button>
                </div>
                <div className="relative w-80">
                    <input type="text" placeholder="ابحث عن قمع..." className="w-full pl-4 pr-10 py-2 bg-slate-50 rounded-lg border-none text-sm text-right focus:ring-2 focus:ring-brand-100 outline-none transition-shadow" />
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                </div>
            </div>

            {/* Funnels List Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-visible">
                <table className="w-full text-right border-collapse">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold">
                        <tr>
                            <th className="p-4 text-right rounded-tr-xl">اسم القمع</th>
                            <th className="p-4 text-center">الحالة</th>
                            <th className="p-4 text-center">الخطوات</th>
                            <th className="p-4 text-center">الأداء</th>
                            <th className="p-4 text-center">تاريخ الإنشاء</th>
                            <th className="p-4 rounded-tl-xl"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {funnels.map(funnel => (
                            <tr
                                key={funnel.id}
                                className="hover:bg-slate-50/50 transition-colors group relative"
                                onMouseEnter={() => setHoveredFunnelId(funnel.id)}
                                onMouseLeave={() => setHoveredFunnelId(null)}
                            >
                                <td className="p-4 relative">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-brand-100 text-brand-600 flex items-center justify-center font-bold text-sm uppercase group-hover:bg-brand-600 group-hover:text-white transition-colors">
                                            {funnel.name.substring(0, 2)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 text-sm">{funnel.name}</p>
                                            <p className="text-xs text-slate-400">{funnel.domain}</p>
                                        </div>
                                    </div>

                                    {/* Stats Overlay appearing on hover */}
                                    <AnimatePresence>
                                        {hoveredFunnelId === funnel.id && (
                                            <div className="absolute top-1/2 left-full -translate-y-1/2 z-50 pointer-events-none pl-4">
                                                {/* Using left-full because parent is TD. In RTL left-full might be tricky. 
                                                     Let's check direction. If page is RTL, left-full goes to the left? No, left is absolute left. 
                                                     "left-full" in RTL LTR logic: 100% left. 
                                                     Since dir="rtl" is usually set on body, 'left' is still physically left.
                                                     Wait, in RTL mode:
                                                     Start is Right. End is Left.
                                                     If I want it "Next to the row", presumably to the left of the table (since table is RTL, columns start Right).
                                                     So I want it to the LEFT of the last column?
                                                     Or right of the first column?
                                                     Let's use a simpler approach: attached to the NAME column (first column on right), so show it to the RIGHT? No that's off screen?
                                                     Let's show it near the PERFORMANCE column.
                                                 */}
                                            </div>
                                        )}
                                    </AnimatePresence>
                                </td>
                                <td className="p-4 text-center">
                                    {funnel.status === 'active' &&
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-bold border border-green-100">
                                            <span className="relative flex h-2 w-2">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                            </span>
                                            <span>نشط</span>
                                        </div>
                                    }
                                    {funnel.status === 'draft' && <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold border border-slate-200">مسودة</span>}
                                    {funnel.status === 'inactive' && <span className="px-3 py-1 bg-red-50 text-red-500 rounded-full text-xs font-bold border border-red-100">غير نشط</span>}
                                </td>
                                <td className="p-4 text-center text-sm text-slate-600">{funnel.steps} خطوات</td>
                                <td className="p-4 text-center relative">
                                    <p className="font-bold text-slate-800 text-sm">{funnel.revenue}</p>
                                    <p className="text-xs text-slate-400">{funnel.orders} طلب</p>

                                    {/* Let's try anchoring to the Performance cell instead, it's more central. */}
                                    <AnimatePresence>
                                        {hoveredFunnelId === funnel.id && (
                                            // Centered 
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 z-100 pt-2 pointer-events-none">
                                                <StatsOverlay stats={funnel.stats} />
                                            </div>
                                        )}
                                    </AnimatePresence>
                                </td>
                                <td className="p-4 text-center text-sm text-slate-500">{funnel.date}</td>
                                <td className="p-4 text-left relative">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setOpenDropdownId(openDropdownId === funnel.id ? null : funnel.id); }}
                                        className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-colors"
                                    >
                                        <MoreVertical size={18} />
                                    </button>

                                    {openDropdownId === funnel.id && (
                                        <>
                                            <div className="fixed inset-0 z-40" onClick={() => setOpenDropdownId(null)} />
                                            <div className="absolute top-10 left-4 w-40 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                                <Link
                                                    href={`/funnels/${funnel.id}/settings`}
                                                    className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-purple-50 hover:text-purple-600 transition-colors"
                                                >
                                                    <Settings size={16} />
                                                    الإعدادات
                                                </Link>
                                            </div>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <CreateFunnelModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={handleCreateFunnel}
                userSubdomain="yaseen"
            />
        </div>
    );
}
