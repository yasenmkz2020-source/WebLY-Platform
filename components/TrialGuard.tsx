'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isTrialExpired } from '@/lib/plans';

export const TrialGuard = ({ user }: { user: any }) => {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // 🛡️ ADMIN BYPASS
        if (user?.email?.toLowerCase() === 'yasinzlitni@gmail.com') return;

        if (isTrialExpired(user)) {
            // Allow access to billing and maybe upgrade pages
            if (!pathname?.includes('/billing') && !pathname?.includes('/upgrade')) {
                router.push('/billing?expired=true');
            }
        }
    }, [user, pathname, router]);

    return null;
};
