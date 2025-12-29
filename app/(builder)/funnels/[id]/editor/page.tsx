"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import EditorLoading from '@/app/editor/loading';
import Sidebar from '@/components/editor/Sidebar';

export default function EditorPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const funnelId = params.id; // Note: In this folder structure it might be 'id' not 'funnelId'
    const stepId = searchParams.get('step');

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate loading the heavy editor
        const timer = setTimeout(() => {
            setLoading(false);
        }, 3000); // 3 seconds fake load
        return () => clearTimeout(timer);
    }, []);

    if (loading) {
        return <EditorLoading />;
    }

    return (
        <div className="flex h-screen w-full bg-slate-50" dir="rtl">
            {/* Main Workspace */}
            {/* Editor Workspace Container */}
            <div className="flex-1 flex flex-row h-full overflow-hidden">
                {/* 1. Right Sidebar (Tools) - Fixed Width */}
                <Sidebar />

                {/* 2. Main Canvas Area (The Page) - Flexible */}
                <div className="flex-1 bg-slate-100/50 p-8 flex items-center justify-center overflow-auto">
                    <div className="w-full max-w-4xl h-full border-2 border-dashed border-slate-300 rounded-2xl flex items-center justify-center text-slate-400 font-medium bg-white/50">
                        Canvas Goes Here
                    </div>
                </div>
            </div>
        </div>
    );
}