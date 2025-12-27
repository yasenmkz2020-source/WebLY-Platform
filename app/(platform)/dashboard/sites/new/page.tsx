"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { Sparkles, Globe, Loader2, ArrowRight } from 'lucide-react';

export default function NewSitePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [subdomain, setSubdomain] = useState('');

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Auto-slugify subdomain from name if subdomain is untouched (optional UX enhancement, 
    // but user specifically asked for "Subdomain validation: Force lowercase, no spaces".
    // I'll implement live formatting on the subdomain field itself).

    const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Force lowercase and replace spaces with dashes
        const val = e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        setSubdomain(val);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim() || !subdomain.trim()) {
            toast.error('الرجاء تعبئة جميع الحقول المطلوبة');
            return;
        }

        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                toast.error('جلسة المستخدم غير صالحة. الرجاء تسجيل الدخول مرة أخرى.');
                router.push('/login');
                return;
            }

            const { data, error } = await supabase
                .from('sites')
                .insert({
                    name: name.trim(),
                    subdomain: subdomain.trim(),
                    user_id: user.id,
                    settings: {}, // Initialize empty settings
                    // Add any other default fields if necessary based on schema
                })
                .select()
                .single();

            if (error) {
                if (error.code === '23505') { // Unique violation
                    toast.error('هذا الرابط مستخدم بالفعل، الرجاء اختيار رابط آخر');
                } else {
                    console.error('Error creating site:', error);
                    toast.error('حدث خطأ أثناء إنشاء الموقع. حاول مرة أخرى.');
                }
                return;
            }

            toast.success('تم إنشاء الموقع بنجاح! 🚀');
            // Redirect to editor
            router.push(`/editor/site/${data.id}`);

        } catch (err) {
            console.error('Unexpected error:', err);
            toast.error('حدث خطأ غير متوقع.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center p-4">
            <div className="w-full max-w-md">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-linear-to-tr from-violet-600 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-violet-200 mb-6 rotate-3">
                        <Sparkles className="text-white w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-3">لنبدأ في بناء موقعك الجديد</h1>
                    <p className="text-slate-500 text-lg">خطوة بسيطة تفصلك عن إطلاق مشروعك للعالم</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
                    <form onSubmit={handleCreate} className="p-8 space-y-6">

                        {/* Site Name Field */}
                        <div className="space-y-2">
                            <label htmlFor="siteName" className="block text-sm font-bold text-slate-700">
                                اسم المشروع
                            </label>
                            <input
                                id="siteName"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="مثـال: متجري الرائع"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all placeholder:text-slate-300 font-medium"
                                autoFocus
                            />
                        </div>

                        {/* Subdomain Field */}
                        <div className="space-y-2">
                            <label htmlFor="subdomain" className="block text-sm font-bold text-slate-700">
                                رابط الموقع (Link)
                            </label>
                            <div className="relative flex items-center direction-ltr">
                                <span className="absolute left-4 text-slate-400">
                                    <Globe size={18} />
                                </span>
                                <input
                                    id="subdomain"
                                    type="text"
                                    value={subdomain}
                                    onChange={handleSubdomainChange}
                                    placeholder="my-awesome-store"
                                    className="w-full pl-12 pr-28 py-3 rounded-xl border border-slate-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all placeholder:text-slate-300 font-mono text-sm text-left"
                                    dir="ltr"
                                />
                                <div className="absolute right-0 top-0 bottom-0 flex items-center px-4 bg-slate-50 border-l border-slate-200 rounded-r-xl text-slate-500 font-mono text-sm select-none">
                                    .webly.ly
                                </div>
                            </div>
                            <p className="text-xs text-slate-400 px-1">
                                يمكنك ربط نطاق خاص (Domain) لاحقاً من الإعدادات.
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="pt-4 space-y-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-violet-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin" size={20} />
                                ) : (
                                    <>
                                        <Sparkles size={20} className="group-hover:animate-pulse" />
                                        <span>إنشاء الموقع الآن</span>
                                    </>
                                )}
                            </button>

                            <Link
                                href="/dashboard"
                                className="block w-full text-center py-3 text-slate-500 font-bold hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all"
                            >
                                إلغاء والعودة
                            </Link>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}
