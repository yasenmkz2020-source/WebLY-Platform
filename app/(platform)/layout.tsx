import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { TopNavigation } from '@/components/TopNavigation';
import { OnboardingTour } from '@/components/OnboardingTour';
import { TrialStatus } from '@/components/TrialStatus';
import { TrialGuard } from '@/components/TrialGuard';
import { Toaster } from 'sonner';

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch Profile for TrialGuard checks
    const { data: profile } = await supabase.from('users').select('plan, created_at').eq('id', user.id).single();

    const userData = {
        plan: profile?.plan || 'trial',
        created_at: profile?.created_at || user.created_at,
        email: user.email?.toLowerCase()
    };

    // 🛡️ SERVER-SIDE ADMIN BYPASS: If Admin, skip additional checks
    const adminEmail =
        user?.email ||
        (user as any)?.emailAddresses?.[0]?.emailAddress ||
        (user as any)?.user_metadata?.email;

    const isAdmin = adminEmail?.toLowerCase() === 'yasinzlitni@gmail.com';

    return (
        <div className="min-h-screen bg-slate-50 font-sans rtl flex flex-col" dir="rtl">
            {!isAdmin && <TrialGuard user={userData} />}

            {!isAdmin && <TrialStatus />}
            <TopNavigation />

            <main className="flex-1 w-full max-w-7xl mx-auto p-6 md:p-8 mt-[140px] pb-20">
                {children}
            </main>

            <OnboardingTour />
            <Toaster position="top-center" richColors />
        </div>
    );
}
