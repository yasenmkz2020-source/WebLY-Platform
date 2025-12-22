"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API delay then redirect to Dashboard
        setTimeout(() => {
            router.push('/dashboard');
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
            <div className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
                <div className="text-center mb-8">
                    <Image src='/logo.jpg' alt='Webly' width={150} height={50} priority className="mx-auto mb-6" />
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">مرحباً بعودتك</h1>
                    <p className="text-slate-500">سجل الدخول للمتابعة إلى لوحة التحكم</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">البريد الإلكتروني</label>
                        <input type="email" placeholder="name@example.com" className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">كلمة المرور</label>
                        <input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none transition-all" />
                    </div>
                    <button disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-all flex justify-center items-center gap-2">
                        {loading ? 'جاري الدخول...' : 'تسجيل الدخول'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-slate-500">
                    ليس لديك حساب؟ <Link href="/signup" className="text-purple-600 font-bold hover:underline">أنشئ حساباً جديداً</Link>
                </div>
            </div>
        </div>
    );
}
