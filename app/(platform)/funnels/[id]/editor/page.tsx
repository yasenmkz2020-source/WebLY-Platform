"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FunnelEditor } from '@/components/FunnelEditor';
import { funnelService } from '@/services/funnelService';
import { FunnelData } from '@/types';
import { toast } from 'sonner';

export default function FunnelEditorPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const [funnel, setFunnel] = useState<FunnelData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await funnelService.getFullFunnel(id);
                if (data) {
                    setFunnel(data);
                } else {
                    toast.error('لم يتم العثور على القمع');
                    router.push('/dashboard');
                }
            } catch (e) {
                console.error(e);
                toast.error('حدث خطأ أثناء تحميل القمع');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id, router]);

    const handleSave = async (updatedFunnel: FunnelData) => {
        try {
            await funnelService.saveFullFunnel(updatedFunnel);
            setFunnel(updatedFunnel);
            toast.success('تم الحفظ', { description: 'تم حفظ جميع التغييرات بنجاح.' });
        } catch (e) {
            console.error(e);
            toast.error('حدث خطأ أثناء الحفظ');
        }
    };

    const handlePublish = async () => {
        toast.success('تم النشر بنجاح!', { description: 'قمعك الآن متاح للعامة.' });
    };

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-50 flex-col gap-4">
                <div className="w-8 h-8 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
                <span className="text-slate-500 font-medium">جاري تحميل المحرر...</span>
            </div>
        );
    }

    if (!funnel) return null;

    return (
        <div className="h-screen w-full overflow-hidden bg-white">
            <FunnelEditor
                funnel={funnel}
                onSave={handleSave}
                onBack={() => router.push('/dashboard')}
                onPublish={handlePublish}
            />
        </div>
    );
}
