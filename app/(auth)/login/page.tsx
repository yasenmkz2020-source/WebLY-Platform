'use client'
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const supabase = createClient();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            toast.error('Invalid login credentials');
            setLoading(false);
            return;
        }

        router.refresh();
        router.push('/dashboard');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="text-center">
                <Link href="/" className="inline-block mb-6 hover:opacity-80 transition-opacity">
                    <Image src="/logo.png?v=1" alt="Webly Logo" width={150} height={50} priority className="h-10 w-auto mx-auto object-contain" />
                </Link>
                <h1 className="text-3xl font-black text-slate-900 mb-2">مرحباً بعودتك 👋</h1>
                <p className="text-slate-500">أدخل بياناتك للدخول إلى لوحة التحكم</p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 block text-right" htmlFor="email">
                        البريد الإلكتروني
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                            <Mail size={18} />
                        </div>
                        <input
                            id="email"
                            type="email"
                            required
                            placeholder="name@company.com"
                            className="w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-3 pr-10 outline-none transition-all shadow-sm"
                            dir="ltr"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-700 block" htmlFor="password">
                            كلمة المرور
                        </label>
                        <Link href="/forgot-password" className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
                            نسيت كلمة المرور؟
                        </Link>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                            <Lock size={18} />
                        </div>
                        <input
                            id="password"
                            type="password"
                            required
                            placeholder="••••••••"
                            className="w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-3 pr-10 outline-none transition-all shadow-sm"
                            dir="ltr"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 font-bold rounded-xl text-lg px-5 py-3.5 mr-2 mb-2 focus:outline-none transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 group"
                >
                    {loading ? (
                        <Loader2 size={24} className="animate-spin" />
                    ) : (
                        <>
                            تسجيل الدخول
                            <ArrowRight size={20} className="group-hover:-translate-x-1 transition-transform" />
                        </>
                    )}
                </button>
            </form>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-4 text-slate-400 font-medium">أو</span>
                </div>
            </div>

            <div className="text-center mt-6">
                <p className="text-slate-500 font-medium">
                    ليس لديك حساب؟{' '}
                    <Link href="/signup" className="text-indigo-600 font-bold hover:text-indigo-700 hover:underline transition-all">
                        أنشئ حساباً مجانياً
                    </Link>
                </p>
            </div>
        </div>
    );
}
