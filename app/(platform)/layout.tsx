"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import CreateFunnelModal from '@/components/CreateFunnelModal';
import { OnboardingTour } from '@/components/OnboardingTour';
import { FunnelData } from '@/types';
import { Toaster } from 'sonner';

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Handle both string (from previous simple impl) and object (from full impl)
    const handleSaveNewFunnel = (funnelNameOrData: string | FunnelData) => {
        const funnelId = typeof funnelNameOrData === 'string'
            ? `new-${Date.now()}`
            : funnelNameOrData.id;

        setIsModalOpen(false);
        router.push(`/builder/${funnelId}`);
    };

    const handleAddFunnel = () => {
        setIsModalOpen(true);
    };

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans rtl" dir="rtl">

            <Sidebar />

            <div className="flex-1 flex flex-col min-w-0">
                <Header onAddFunnel={handleAddFunnel} />

                <main className="flex-1 p-8 overflow-y-auto pb-20 lg:pb-8">
                    {children}
                </main>
            </div>

            <CreateFunnelModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleSaveNewFunnel}
            />
            <OnboardingTour />
            <Toaster position="top-center" richColors />
        </div>
    );
}
