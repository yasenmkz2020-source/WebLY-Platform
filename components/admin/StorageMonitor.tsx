'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Database, AlertCircle } from 'lucide-react';

const StorageMonitor = () => {
    const [usageBytes, setUsageBytes] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const supabase = createClient();
    const LIMIT_MB = 1000; // 1 GB Free Tier Limit

    useEffect(() => {
        const fetchStorageUsage = async () => {
            try {
                // Call the RPC function 'get_storage_usage'
                // Ensure this function exists in Supabase:
                // create or replace function get_storage_usage() returns bigint language sql security definer as $$ select sum((metadata->>'size')::bigint) from storage.objects; $$;
                const { data, error } = await supabase.rpc('get_storage_usage');

                if (error) throw error;

                // data is in bytes
                setUsageBytes(Number(data) || 0);
            } catch (err: any) {
                console.error('Error fetching storage usage:', err);
                // If RPC not found, it might mean the user hasn't created it yet.
                // We'll show 0 but log the error.
                // Or maybe show a small warning if it's a specific 'function not found' error.
                if (err.message && err.message.includes('function not found')) {
                    setError('RPC Missing');
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchStorageUsage();
    }, []);

    // Conversions
    const usageMB = usageBytes / (1024 * 1024);
    const percentage = Math.min((usageMB / LIMIT_MB) * 100, 100);

    // Status Logic
    const isOverLimit = usageMB > LIMIT_MB;
    const isNearLimit = percentage > 80;

    // Color Logic
    let barColor = 'bg-emerald-500';
    if (isOverLimit) barColor = 'bg-red-600';
    else if (isNearLimit) barColor = 'bg-red-500';

    // Est Cost Logic
    const estCost = isOverLimit ? 'Est: $25/mo' : 'Estimated Cost: Free';

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-full relative overflow-hidden">

            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div>
                    <p className="text-slate-500 text-sm font-bold mb-1">مساحة التخزين</p>
                    <h3 className="text-2xl font-black text-slate-800 flex items-baseline gap-1" dir="ltr">
                        {isLoading ? (
                            <span className="animate-pulse bg-slate-200 h-8 w-16 rounded block"></span>
                        ) : (
                            <>
                                <span>{usageMB.toFixed(2)}</span>
                                <span className="text-sm text-slate-400 font-medium">MB</span>
                            </>
                        )}
                    </h3>
                </div>
                <div className={`p-3 rounded-xl ${isNearLimit ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                    <Database size={24} />
                </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-3 mb-3 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-1000 ${barColor}`}
                    style={{ width: `${isLoading ? 0 : percentage}%` }}
                ></div>
            </div>

            {/* Footer Info */}
            <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-slate-400" dir="ltr">
                    Limit: {LIMIT_MB} MB
                </span>
                <span className={`${isOverLimit ? 'text-red-600 font-bold' : 'text-emerald-600'}`}>
                    {estCost}
                </span>
            </div>

            {/* Error/Warning Overlay if RPC missing */}
            {error === 'RPC Missing' && (
                <div className="absolute inset-0 bg-white/90 flex flex-col items-center justify-center text-center p-4 z-10">
                    <AlertCircle className="text-amber-500 mb-2" size={32} />
                    <p className="text-slate-800 font-bold text-sm">إعداد مطلوب</p>
                    <p className="text-slate-500 text-xs mt-1">يرجى تشغيل استعلام SQL في Supabase لإنشاء دالة get_storage_usage</p>
                </div>
            )}
        </div>
    );
};

export default StorageMonitor;
