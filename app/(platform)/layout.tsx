"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { OnboardingTour } from '@/components/OnboardingTour';
import { Toaster } from 'sonner';

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    return (
        <div className="flex min-h-screen bg-slate-50 font-sans rtl" dir="rtl">

            <Sidebar />

            <div className="flex-1 flex flex-col min-w-0">
                <Header />

                <main className="flex-1 p-8 overflow-y-auto pb-20 lg:pb-8">
                    {children}
                </main>
            </div>

            <OnboardingTour />
            <Toaster position="top-center" richColors />
        </div>
    );
}
