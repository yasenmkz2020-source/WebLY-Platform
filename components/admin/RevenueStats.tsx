'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Wallet, Clock, TrendingUp, DollarSign } from 'lucide-react';

const RevenueStats = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        pendingRevenue: 0,
        successRate: 0,
        totalRequests: 0
    });

    const supabase = createClient();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data, error } = await supabase
                    .from('upgrade_requests')
                    .select('amount_due, status');

                if (error) throw error;

                let total = 0;
                let pending = 0;
                let approvedCount = 0;
                let rejectedCount = 0;
                let totalCount = data?.length || 0;

                data?.forEach(row => {
                    const amt = Number(row.amount_due) || 0;
                    const status = (row.status || '').toLowerCase();

                    if (status === 'approved') {
                        total += amt;
                        approvedCount++;
                    } else if (status === 'pending') {
                        pending += amt;
                    } else if (status === 'rejected') {
                        rejectedCount++;
                    }
                });

                // Success Rate: Approved / (Approved + Rejected) * 100
                // We ignore pending for success rate accuracy usually, or we can do Approved / Total.
                // Let's stick to "Resolved Success Rate" (Approved vs Rejected) as it's more meaningful for performance.
                const resolvedCount = approvedCount + rejectedCount;
                const rate = resolvedCount > 0 ? (approvedCount / resolvedCount) * 100 : 0;

                setStats({
                    totalRevenue: total,
                    pendingRevenue: pending,
                    successRate: rate,
                    totalRequests: totalCount
                });

            } catch (err) {
                console.error('Error loading revenue stats:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US').format(amount);
    };

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-pulse">
                {[1, 2, 3].map(i => <div key={i} className="h-28 bg-slate-200 rounded-2xl"></div>)}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Card 1: Total Revenue */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow cursor-default">
                <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl">
                    <Wallet size={28} strokeWidth={2.5} />
                </div>
                <div>
                    <p className="text-slate-500 text-sm font-bold mb-1">إجمالي الإيرادات (المحصلة)</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-slate-900" dir="ltr">{formatCurrency(stats.totalRevenue)}</span>
                        <span className="text-sm font-bold text-slate-500">د.ل</span>
                    </div>
                </div>
            </div>

            {/* Card 2: Pending Cash */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow cursor-default">
                <div className="p-4 bg-amber-50 text-amber-600 rounded-xl">
                    <Clock size={28} strokeWidth={2.5} />
                </div>
                <div>
                    <p className="text-slate-500 text-sm font-bold mb-1">مبالغ قيد الانتظار</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-amber-600" dir="ltr">{formatCurrency(stats.pendingRevenue)}</span>
                        <span className="text-sm font-bold text-slate-500">د.ل</span>
                    </div>
                </div>
            </div>

            {/* Card 3: Success Rate */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow cursor-default">
                <div className="p-4 bg-blue-50 text-blue-600 rounded-xl">
                    <TrendingUp size={28} strokeWidth={2.5} />
                </div>
                <div>
                    <p className="text-slate-500 text-sm font-bold mb-1">نسبة نجاح الطلبات</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-slate-900" dir="ltr">{stats.successRate.toFixed(1)}%</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RevenueStats;
