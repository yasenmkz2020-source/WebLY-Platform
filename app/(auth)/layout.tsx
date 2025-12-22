import React from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 overflow-hidden">

            {/* Left Column: Brand Wall (Hidden on Mobile) */}
            <div className="hidden lg:flex flex-col relative bg-linear-to-br from-indigo-900 via-purple-900 to-indigo-950 text-white p-12 overflow-hidden">
                {/* Abstract Patterns */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-white blur-[150px]"></div>
                    <div className="absolute bottom-[0%] right-[0%] w-[50%] h-[60%] rounded-full bg-purple-500 blur-[150px]"></div>
                </div>

                {/* Vertical Center Content */}
                <div className="relative z-10 flex-1 flex flex-col justify-center items-start max-w-lg mx-auto">
                    <div className="mb-8">
                        <div className="bg-white/10 backdrop-blur-sm border border-white/10 p-4 rounded-2xl w-16 h-16 flex items-center justify-center mb-6">
                            <span className="text-3xl">🚀</span>
                        </div>
                        <div className="flex gap-1 mb-4">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Star key={i} size={20} fill="#fbbf24" className="text-amber-400" />
                            ))}
                        </div>
                        <h2 className="text-3xl font-bold leading-relaxed tracking-tight">
                            "ساعدني ويبلي في مضاعفة مبيعاتي 3 مرات في شهر واحد. الأدوات سهلة جداً ولم أحتج لأي مبرمج."
                        </h2>
                    </div>

                    <div className="flex items-center gap-4 mt-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-200 border-2 border-indigo-400"></div>
                        <div>
                            <p className="font-bold text-lg">أحمد الفلاني</p>
                            <p className="text-indigo-200 text-sm">تاجر إلكتروني - طرابلس</p>
                        </div>
                    </div>
                </div>

                {/* Footer Copy */}
                <div className="relative z-10 mt-auto text-indigo-300 text-sm">
                    © 2025 WebLY Platform. جميع الحقوق محفوظة.
                </div>
            </div>

            {/* Right Column: Form Container */}
            <div className="flex items-center justify-center bg-white p-6 sm:p-12 lg:p-24 overflow-y-auto">
                <div className="w-full max-w-md space-y-8">
                    {children}
                </div>
            </div>

        </div>
    );
}
