'use client';

import React from 'react';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface ProLockProps {
    plan?: string;
    children: React.ReactNode;
    featureName: string;
}

export const ProLock = ({ plan, children, featureName }: ProLockProps) => {
    const router = useRouter();
    const isPro = plan === 'pro';

    if (isPro) {
        return <>{children}</>;
    }

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        toast('ميزة احترافية 🔒', { // Title
            description: `عذراً، ميزة "${featureName}" متاحة فقط في الباقة الاحترافية.`,
            action: {
                label: 'ترقية الحساب',
                onClick: () => router.push('/billing')
            },
            // Ensure RTL styling for toast if Sonner doesn't auto-detect or if global config is missing
            style: {
                direction: 'rtl',
                fontFamily: 'inherit' // Inherit app font
            },
            duration: 5000,
        });
    };

    return (
        <div
            onClick={handleClick}
            className="relative group cursor-pointer rounded-lg overflow-hidden border border-transparent hover:border-amber-200 transition-all"
        >
            {/* Disabled Content */}
            <div className="opacity-50 blur-[0.5px] pointer-events-none grayscale select-none transition-all group-hover:blur-[1px]">
                {children}
            </div>

            {/* Lock Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-white/5 group-hover:bg-amber-50/10 transition-colors">
                <div className="bg-white/95 p-3 rounded-full shadow-lg border border-amber-100 group-hover:scale-110 transition-transform flex items-center justify-center">
                    <Lock className="w-5 h-5 text-amber-500 fill-amber-100" />
                </div>

                {/* Optional Tooltip on Hover */}
                <span className="mt-2 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                    متاح فقط في Pro
                </span>
            </div>
        </div>
    );
};
