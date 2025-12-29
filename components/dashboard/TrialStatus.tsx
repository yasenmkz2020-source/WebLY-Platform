import React from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';

interface TrialStatusProps {
    user: {
        plan?: string;
        created_at?: string | Date;
    };
    storageUsed: number;
    storageLimit: number;
}

export const TrialStatus = ({ user, storageUsed, storageLimit }: TrialStatusProps) => {
    const plan = user?.plan || 'trial';
    const isPro = plan === 'pro';

    // 1. Calculate Days Left
    const calculateDaysLeft = () => {
        if (!user?.created_at) return 7;
        const start = new Date(user.created_at);
        const now = new Date();
        const diff = now.getTime() - start.getTime();
        const daysPassed = Math.ceil(diff / (1000 * 60 * 60 * 24));

        // If created just now, 0 days passed => 7 days left.
        // Logic: 7 - daysPassed. If daysPassed > 7, result < 0.
        return 7 - daysPassed;
    };

    const daysLeft = calculateDaysLeft();

    // 2. Storage Progress
    const actualLimit = isPro ? (10 * 1024 * 1024 * 1024) : storageLimit; // Enforce display limit consistency
    const progress = Math.min((storageUsed / actualLimit) * 100, 100);

    // Helper: Format Bytes
    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const limitLabel = formatBytes(actualLimit);
    const usedLabel = formatBytes(storageUsed);

    // Color Logic
    let barColor = 'bg-blue-500';
    if (progress > 75) barColor = 'bg-orange-500';
    if (progress > 90) barColor = 'bg-red-500';

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm" dir="rtl">

            {/* SECTION A: COUNTDOWN (Trial Only) */}
            {!isPro && (
                <div className="mb-4 pb-4 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            {daysLeft > 3 ? (
                                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                            ) : daysLeft > 0 ? (
                                <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)] animate-pulse"></div>
                            ) : (
                                <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
                            )}

                            <span className={`text-xs font-bold ${daysLeft <= 3 ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'}`}>
                                {daysLeft > 0 ? `فترة تجريبية: باقي ${daysLeft} أيام` : 'انتهت الفترة التجريبية'}
                            </span>
                        </div>
                    </div>

                    {/* Action Button */}
                    <Link href="/billing" className="flex items-center justify-center gap-2 w-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold py-2 rounded-lg transition-all group shadow-purple-200 shadow-lg hover:shadow-purple-300">
                        <Zap size={14} className="group-hover:text-yellow-300 transition-colors" />
                        <span>ترقية الحساب</span>
                    </Link>
                </div>
            )}

            {/* SECTION B: STORAGE METER */}
            <div>
                <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] text-slate-500 font-bold">المساحة المستخدمة</span>
                    <span className="text-[10px] text-slate-400 font-mono dir-ltr">{usedLabel} / {limitLabel}</span>
                </div>

                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>

                {/* Pro Badge (If Pro) */}
                {isPro && (
                    <div className="mt-3 flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-100">
                        <Zap size={16} fill="currentColor" />
                        <span className="text-xs font-bold">عضوية Pro المميزة</span>
                    </div>
                )}
            </div>
        </div>
    );
};
