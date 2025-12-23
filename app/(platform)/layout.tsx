import React from 'react';
import { TopNavigation } from '@/components/TopNavigation';
import { OnboardingTour } from '@/components/OnboardingTour';
import { TrialStatus } from '@/components/TrialStatus';
import { Toaster } from 'sonner';

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-slate-50 font-sans rtl flex flex-col" dir="rtl">


            <TrialStatus />
            <TopNavigation />

            <main className="flex-1 w-full max-w-7xl mx-auto p-6 md:p-8 mt-[140px] pb-20">
                {children}
            </main>

            <OnboardingTour />
            <Toaster position="top-center" richColors />
        </div>
    );
}
