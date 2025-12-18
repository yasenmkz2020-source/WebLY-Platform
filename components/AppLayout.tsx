import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CreateFunnelModal } from './CreateFunnelModal';
import { FunnelData } from '../types';

interface AppLayoutProps {
    children: React.ReactNode;
    activeMenu: string;
    setActiveMenu: (menu: string) => void;
    sidebarHidden: boolean;
    setSidebarHidden: (hidden: boolean) => void;
    userAvatar?: string;
    userEmail?: string;
    onLogout: () => void;
    onNavigateToEditor: (funnel: FunnelData) => void;
    onShowFunnelHub?: () => void;
    showFunnelHub?: boolean; // Prop to handle funnel hub specific rendering or actions if needed here
    userSubdomain?: string;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
    children,
    activeMenu,
    setActiveMenu,
    sidebarHidden,
    setSidebarHidden,
    userAvatar,
    userEmail,
    onLogout,
    onNavigateToEditor,
    onShowFunnelHub,
    userSubdomain = 'username.webly.ly'
}) => {
    // Moved State: Modal Visibility
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Initial Resize Check (Moved from MainDashboard)
    React.useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth <= 1024) {
                setSidebarHidden(true);
            } else {
                setSidebarHidden(false);
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [setSidebarHidden]);

    // Command Palette Listener for Create Funnel
    React.useEffect(() => {
        const handleCreateFunnelEvent = () => setIsCreateModalOpen(true);
        window.addEventListener('webly:create-funnel', handleCreateFunnelEvent);
        return () => window.removeEventListener('webly:create-funnel', handleCreateFunnelEvent);
    }, []);

    const handleFunnelCreated = (funnelData: FunnelData) => {
        setIsCreateModalOpen(false);
        if (onNavigateToEditor) {
            onNavigateToEditor(funnelData);
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F8FC] flex overflow-hidden relative" dir="rtl">
            {/* 1. Sidebar */}
            <Sidebar
                activeMenu={activeMenu}
                setActiveMenu={setActiveMenu}
                sidebarHidden={sidebarHidden}
                userAvatar={userAvatar}
                userEmail={userEmail}
                onLogout={onLogout}
                onToggleSidebar={() => setSidebarHidden(!sidebarHidden)}
                onShowFunnelHub={onShowFunnelHub}
            />

            {/* 2. Main content area including Header */}
            <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarHidden ? 'mr-[80px]' : 'mr-[280px]'}`}>

                {/* Header (Top Bar) - Now integrated here */}
                {/* Note: FunnelDashboard and MainDashboard might have their own specific headers or modify this. 
                    However, lifting state implies correct header usage. 
                    If the current page (children) provides its own header, we might have duplication.
                    Based on the request, we pass onAddFunnel down or provide it via a slot?
                    Or better, use the header on the layout level if it's common.
                    For now, we'll expose a prop or context? 
                    Actually, MainDashboard has its own structural needs. 
                    But let's stick to the prompt's request: This layout wraps content.
                */}

                {/* We will NOT render the header here IF the children (like FunnelDashboard) are full-screen takeovers.
                    But for MainDashboard list view, it is part of the layout.
                    Let's assume this layout is for the "Main Dashboard" view mostly.
                 */}

                {/* 
                   Wait, FunnelDashboard is a full takeover. 
                   If we wrap everything in AppLayout, FunnelDashboard will be inside it.
                   FunnelDashboard has its own sidebar logic in the original code? 
                   No, we refactored FunnelDashboard to use the shared sidebar? 
                   Actually, FunnelDashboard has its own `FunnelSidebar` in the previous implementation.
                   
                   Let's stick to providing the modal context.
                 */}

                {children}
            </div>

            {/* 3. Global Create Funnel Modal */}
            <CreateFunnelModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={handleFunnelCreated}
                userSubdomain={userSubdomain}
            />
        </div>
    );
};
