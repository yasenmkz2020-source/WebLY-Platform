"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, Lock, Zap } from 'lucide-react';

export function TrialStatus() {
    // Mock Data: In a real app, this comes from your User Context / DB
    const [status, setStatus] = useState<'trial' | 'active' | 'expired'>('trial');
    const [daysLeft, setDaysLeft] = useState(3); // Example: 3 Days left
    const [isVisible, setIsVisible] = useState(true);

    // Simulate checking logic on mount
    useEffect(() => {
        // You would fetch the real user status here
        // const user = await fetchUser();
        // checkTrial(user.joinedDate);

        // For demonstration logic:
        // setStatus('expired'); // Uncomment to test expired state
    }, []);

    // 1. If Active (Paid), show nothing
    if (status === 'active') return null;

    // 2. If Expired, show Blocking Modal
    if (status === 'expired' || daysLeft <= 0) {
        return (
            <div className="fixed inset-0 z-[9999] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full text-center p-8 border border-red-100 overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-full h-2 bg-red-500"></div>
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
                        <Lock size={32} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 mb-3">انتهت فترتك التجريبية</h2>
                    <p className="text-slate-500 mb-8 leading-relaxed">
                        نأمل أن تكون قد استمتعت بتجربة Webly. لمتابعة بناء مساراتك وزيادة مبيعاتك، يرجى ترقية حسابك الآن.
                    </p>
                    <Link href="/upgrade" className="block w-full bg-linear-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-500/30 transition-all hover:scale-[1.02]">
                        ترقية الحساب الآن
                    </Link>
                </div>
            </div>
        );
    }

    // 3. If Trial Active, show Warning Banner
    if (!isVisible) return null;

    return (
        <div className="bg-amber-50 border-b border-amber-100 text-amber-900 px-4 py-3 relative">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <AlertCircle size={20} className="text-amber-600 shrink-0" />
                    <p className="text-sm font-medium">
                        فترتك التجريبية تنتهي خلال <span className="font-bold">{daysLeft} أيام</span>. لا تفقد الوصول إلى بياناتك.
                    </p>
                </div>
                <Link href="/upgrade" className="whitespace-nowrap bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-sm">
                    ترقية الآن
                </Link>
            </div>
        </div>
    );
}
