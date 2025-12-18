import React from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, MousePointerClick, Users } from 'lucide-react';

interface FunnelStats {
    views: number;
    leads: number;
    conversion: number;
    history: { value: number }[];
}

interface StatsOverlayProps {
    stats: FunnelStats;
}

export const StatsOverlay: React.FC<StatsOverlayProps> = ({ stats }) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, x: -20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute z-50 top-1/2 -translate-y-1/2 right-full mr-4 w-72 bg-white/95 backdrop-blur-lg border border-purple-200/50 rounded-2xl shadow-xl p-4 overflow-hidden pointer-events-none"
            dir="rtl"
        >
            {/* Header / Title if needed, simpler to just show metrics */}

            <div className="flex justify-between items-end mb-4">
                <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-400">معدل التحويل</span>
                    <span className="text-2xl font-bold text-green-600 flex items-center gap-1">
                        {stats.conversion}%
                        <ArrowUpRight size={14} />
                    </span>
                </div>

                <div className="flex gap-4">
                    <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                            <Users size={12} />
                            زيارات
                        </span>
                        <span className="font-bold text-slate-700">{stats.views.toLocaleString()}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                            <MousePointerClick size={12} />
                            تحويلات
                        </span>
                        <span className="font-bold text-slate-700">{stats.leads.toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Micro Sparkline */}
            <div className="h-16 w-full -mx-1">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.history}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#8b5cf6"
                            strokeWidth={2}
                            dot={false}
                            animationDuration={500}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="absolute inset-0 bg-linear-to-t from-white/10 to-transparent pointer-events-none"></div>
        </motion.div>
    );
};
