'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isTrialExpired } from '@/lib/plans';

export const TrialGuard = ({ user }: { user: any }) => {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // 🛡️ ADMIN BYPASS
        const isAdmin =
            user?.email?.toLowerCase() === 'yasinzlitni@gmail.com' ||
            user?.emailAddresses?.[0]?.emailAddress?.toLowerCase() === 'yasinzlitni@gmail.com' ||
            user?.user_metadata?.email?.toLowerCase() === 'yasinzlitni@gmail.com';

        if (isAdmin) return;

        if (isTrialExpired(user)) {
            // Allow access to billing and maybe upgrade pages
            if (!pathname?.includes('/billing') && !pathname?.includes('/upgrade')) {
                router.push('/billing?expired=true');
            }
        }
    }, [user, pathname, router]);

    return null;
};
