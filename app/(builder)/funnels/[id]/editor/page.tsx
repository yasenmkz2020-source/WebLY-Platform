"use client";
import React from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { FunnelEditor } from '@/components/FunnelEditor';

export default function EditorPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();

    // Capture the IDs from the URL
    const funnelId = params.id as string;
    const stepId = searchParams.get('step') || undefined;

    const handleBack = () => {
        router.push(`/funnels/${funnelId}`);
    };

    const handleSave = (data: any) => {
        console.log('Saving funnel data:', data);
        // Implement save logic here
    };

    const handlePublish = () => {
        console.log('Publishing funnel');
    };

    return (
        <FunnelEditor
            funnel={null} // Passing null triggers the internal mock data initialization
            onBack={handleBack}
            onSave={handleSave}
            onPublish={handlePublish}
        />
    );
}