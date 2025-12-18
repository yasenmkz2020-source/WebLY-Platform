// components/FunnelCard.tsx
"use client";
import React from 'react';
import Link from 'next/link';
import { ArrowUp, ArrowDown, Users, DollarSign, Edit, Zap } from 'lucide-react';

interface FunnelData {
    id: string;
    title: { ar: string; en: string };
    status: { ar: string; en: string };
    steps: number;
    visitors: number;
    revenue: string;
    trend: string;
}

interface FunnelCardProps {
    data: FunnelData;
}

const FunnelCard: React.FC<FunnelCardProps> = ({ data }) => {
    // Assuming Arabic default as we removed LanguageContext
    const title = data.title.ar;
    const statusLabel = data.status.ar;

    const statusColor = data.status.ar === 'نشط' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500';
    const trendColor = data.trend === 'up' ? 'text-green-600' : (data.trend === 'down' ? 'text-red-600' : 'text-slate-500');
    const TrendIcon = data.trend === 'up' ? ArrowUp : (data.trend === 'down' ? ArrowDown : Zap);

    return (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
            <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold text-slate-800 line-clamp-2">{title}</h3>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColor}`}>
                    {statusLabel}
                </span>
            </div>

            <div className="flex items-center justify-between text-sm text-slate-600 mb-4">
                <span>{data.steps} خطوات</span>
                <Link href={`/builder/${data.id}`} className="text-purple-600 hover:text-purple-700 flex items-center gap-1 font-medium">
                    <Edit size={14} />
                    تعديل
                </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                {/* Visitors */}
                <div className="flex items-center gap-2">
                    <Users size={18} className="text-purple-500" />
                    <div>
                        <p className="text-xs text-slate-500">الزوار</p>
                        <p className="font-bold text-slate-800">{data.visitors}</p>
                    </div>
                </div>

                {/* Revenue */}
                <div className="flex items-center gap-2">
                    <DollarSign size={18} className="text-green-500" />
                    <div>
                        <p className="text-xs text-slate-500">الإيراد</p>
                        <p className="font-bold text-slate-800 flex items-center gap-1">
                            {data.revenue}
                            <TrendIcon size={14} className={trendColor} />
                        </p>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default FunnelCard;
