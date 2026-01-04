'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { funnelService } from '@/services/funnelService';
import { FunnelEditor } from '@/components/FunnelEditor';
import { Loader2, AlertCircle } from 'lucide-react';
import { Toaster } from 'sonner';

export default function EditorPage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();

    // State
    const [funnelData, setFunnelData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Get the active step from URL (e.g. ?step=landing-page)
    const activeStepSlug = searchParams.get('step');

    useEffect(() => {
        const load = async () => {
            try {
                const id = params.id as string;
                console.log("Attempting to fetch funnel with ID:", id);

                const data = await funnelService.getFullFunnel(id);
                console.log("✅ Data Received:", data);

                if (!data) {
                    throw new Error("Funnel data came back NULL");
                }

                if (!data.pages || data.pages.length === 0) {
                    throw new Error("Funnel has NO PAGES. Editor cannot open.");
                }

                setFunnelData(data);
            } catch (err: any) {
                console.error("❌ Editor Load Error:", err);
                setError(err.message || "Failed to load editor");
            } finally {
                setIsLoading(false);
            }
        };

        load();
    }, [params.id]);

    if (isLoading) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 gap-4">
                <Loader2 className="w-10 h-10 text-violet-600 animate-spin" />
                <p className="text-slate-500 font-medium">جاري تحضير المحرر...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50 p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center border border-red-100">
                    <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle size={32} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">تعذر تحميل المحرر</h2>
                    <p className="text-gray-500 mb-6 dir-ltr text-sm font-mono bg-gray-50 p-2 rounded">
                        Error: {error}
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="w-full py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700 transition-all"
                    >
                        إعادة المحاولة
                    </button>
                    <button
                        onClick={() => router.push('/funnels')}
                        className="w-full mt-3 py-3 text-gray-500 hover:text-gray-700 font-medium"
                    >
                        العودة للوحة التحكم
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <Toaster position="top-center" richColors />
            <FunnelEditor
                funnel={funnelData}
                initialStep={activeStepSlug}
                onBack={() => router.push('/funnels')}
            />
        </>
    );
}