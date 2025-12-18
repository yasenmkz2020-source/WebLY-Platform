"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CreateFunnelModal } from './CreateFunnelModal';

interface AppWrapperProps {
    children: React.ReactNode;
}

const AppWrapper: React.FC<AppWrapperProps> = ({ children }) => {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSaveNewFunnel = () => {
        // Logic for saving/simulating funnel creation
        const newFunnelId = `new-${Date.now()}`;

        setIsModalOpen(false); // Close modal
        // Note: The modal should navigate *after* saving. This logic is safe.
        router.push(`/builder/${newFunnelId}`);
    };

    const handleAddFunnel = () => {
        setIsModalOpen(true);
    };

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans rtl" dir="rtl">
            {/* Sidebar is Persistent */}
            <Sidebar />

            <div className="flex-1 flex flex-col min-w-0">
                {/* Header receives the modal open function */}
                <Header onAddFunnel={handleAddFunnel} />

                {/* Main Content Area */}
                <main className="flex-1 p-8 overflow-y-auto">
                    {children}
                </main>
            </div>

            {/* MODAL is rendered here, ensuring it is always available with z-[9999] */}
            <CreateFunnelModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => handleSaveNewFunnel()}
                userSubdomain="default"
            />
        </div>
    );
};

export default AppWrapper;
