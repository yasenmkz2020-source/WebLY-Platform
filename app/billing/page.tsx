'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { ShieldCheck, Zap } from 'lucide-react';

export default function BillingPage() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    useEffect(() => {
        async function getUser() {
            const { data } = await supabase.auth.getUser();
            setUser(data.user);
            setLoading(false);
        }
        getUser();
    }, [supabase]);

    if (loading) return <div className="p-20 text-center">Loading Billing...</div>;

    const email = user?.email || user?.emailAddresses?.[0]?.emailAddress || user?.user_metadata?.email;
    const isAdmin = email?.toLowerCase() === 'yasinzlitni@gmail.com';

    if (isAdmin) {
        return (
            <div className="p-10 text-center min-h-screen flex flex-col items-center justify-center bg-white" dir="ltr">
                <div className="border-4 border-indigo-600 p-12 rounded-3xl shadow-2xl max-w-md w-full">
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Webly Admin Control</h1>
                    <div className="bg-indigo-50 text-indigo-700 py-2 px-4 rounded-full font-bold text-sm mb-6 inline-block">
                        Admin: {email}
                    </div>

                    <p className="text-xl font-bold text-slate-600 mb-8">
                        Status: <span className="text-green-600">God Mode Active 🛡️</span>
                    </p>

                    <div className="space-y-4">
                        <a
                            href="/templates"
                            className="block w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                        >
                            Manage Templates
                        </a>
                        <a
                            href="/dashboard"
                            className="block w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-all"
                        >
                            Back to Dashboard
                        </a>
                    </div>

                    <p className="mt-8 text-[10px] text-slate-400 font-mono italic">
                        Bypass protocol engaged. All restrictions lifted.
                    </p>
                </div>
            </div>
        );
    }

    // Default Billing View for regular users (Simplified placeholder)
    return (
        <div className="p-20 text-center" dir="rtl">
            <h1 className="text-3xl font-bold mb-6">باقات الاشتراك</h1>
            <p className="text-slate-600 mb-10">اختر الباقة المناسبة لمشروعك.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                <div className="p-8 border rounded-2xl shadow-sm hover:shadow-md transition-all">
                    <h2 className="text-xl font-bold mb-2">مجاني</h2>
                    <p className="text-4xl font-black mb-6">0 <span className="text-sm font-normal">ل.د</span></p>
                    <button className="w-full py-3 rounded-xl bg-slate-100 font-bold">الحالي</button>
                </div>
                <div className="p-8 border-2 border-indigo-600 rounded-2xl shadow-xl transform scale-105">
                    <div className="bg-indigo-600 text-white text-[10px] font-bold py-1 px-3 rounded-full absolute -top-3 left-1/2 -translate-x-1/2">الأكثر طلباً</div>
                    <h2 className="text-xl font-bold mb-2">محترف</h2>
                    <p className="text-4xl font-black mb-6">59 <span className="text-sm font-normal">ل.د</span></p>
                    <button className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold">اشتراك الآن</button>
                </div>
                <div className="p-8 border rounded-2xl shadow-sm hover:shadow-md transition-all">
                    <h2 className="text-xl font-bold mb-2">أعمال</h2>
                    <p className="text-4xl font-black mb-6">149 <span className="text-sm font-normal">ل.د</span></p>
                    <button className="w-full py-3 rounded-xl bg-slate-800 text-white font-bold">اشتراك الآن</button>
                </div>
            </div>
        </div>
    );
}
