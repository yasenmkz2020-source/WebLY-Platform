import React from 'react';
import Link from 'next/link';
import { Timer, ArrowRight } from 'lucide-react';

export default function ComingSoonPage() {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center font-[IBM Plex Sans Arabic] p-4" dir="rtl">
            <div className="max-w-md w-full text-center">
                <div className="mb-8 flex justify-center">
                    <div className="w-24 h-24 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600 shadow-xl shadow-indigo-100 animate-pulse">
                        <Timer size={48} />
                    </div>
                </div>

                <h1 className="text-4xl font-black text-slate-900 mb-4">قريباً...</h1>
                <p className="text-xl text-slate-500 mb-10 leading-relaxed">
                    نحن نعمل بجد لإطلاق هذه الصفحة. <br />
                    تابعنا للحصول على التحديثات!
                </p>

                <div className="flex justify-center">
                    <Link href="/" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-all hover:-translate-y-1 shadow-lg shadow-indigo-200">
                        العودة للصفحة الرئيسية
                        <ArrowRight size={20} className="rotate-180" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
