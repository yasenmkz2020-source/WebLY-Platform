"use client";
import React from 'react';
import { AffiliateAdminDashboard } from '@/components/AffiliateAdminDashboard'; // Assuming path relative to app/ is accessible or use ../../../components

export default function AffiliatesPage() {
    return (
        <div className="h-full flex flex-col">
            <AffiliateAdminDashboard />
        </div>
    );
}
