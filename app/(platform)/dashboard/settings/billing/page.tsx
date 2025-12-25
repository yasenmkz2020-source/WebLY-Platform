"use client";

import React, { useEffect, useState } from 'react';
import { Settings, ExternalLink, TriangleAlert, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function BillingPage() {
    const [tier, setTier] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [canceling, setCanceling] = useState(false);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        const fetchTier = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('profiles').select('subscription_tier').eq('id', user.id).single();
                if (data) setTier(data.subscription_tier || 'free');
            }
            setLoading(false);
        };
        fetchTier();
    }, []);

    const handleCancel = async () => {
        if (!confirm("Are you sure? You will lose access to premium features immediately. \n\n هل أنت متأكد؟ ستفقد صلاحياتك فوراً.")) return;

        setCanceling(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("No user");

            const { error } = await supabase
                .from('profiles')
                .update({ subscription_tier: 'free' })
                .eq('id', user.id);

            if (error) throw error;

            toast.success("Subscription cancelled.");
            window.location.reload();
        } catch (e: any) {
            toast.error(e.message);
        } finally {
            setCanceling(false);
        }
    };

    if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="animate-spin text-slate-400" /></div>;

    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center" dir="rtl">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-md w-full">
                <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Settings className="w-8 h-8 text-indigo-600" />
                </div>

                <h1 className="text-xl font-bold text-slate-900 mb-2">تفاصيل الاشتراك</h1>
                <p className="text-slate-500 text-sm mb-6">باقتك الحالية</p>

                <div className="bg-slate-50 rounded-xl p-6 mb-8 border border-slate-100">
                    <span className="block text-2xl font-black text-indigo-700 uppercase tracking-wider mb-2">{tier}</span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> Active
                    </span>
                </div>

                <div className="space-y-3">
                    <Link
                        href="/upgrade"
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-2"
                    >
                        <span>تغيير الخطة / ترقية</span>
                        <ExternalLink size={16} />
                    </Link>

                    {tier !== 'free' && (
                        <button
                            onClick={handleCancel}
                            disabled={canceling}
                            className="w-full py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl transition flex items-center justify-center gap-2"
                        >
                            {canceling ? <Loader2 className="animate-spin" size={18} /> : <span>إلغاء الاشتراك</span>}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
