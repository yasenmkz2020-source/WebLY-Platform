'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isTrialExpired } from '@/lib/plans';

export const TrialGuard = ({ user }: { user: any }) => {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // 🚿 NUCLEAR BYPASS: Client-side redirects disabled for development
        return;

        /* 
        if (isTrialExpired(user)) {
            if (!pathname?.includes('/billing') && !pathname?.includes('/upgrade')) {
                router.push('/billing?expired=true');
            }
        }
        */
    }, [user, pathname, router]);

    return null;
};
